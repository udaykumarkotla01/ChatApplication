const WebSocket = require('ws');
const http = require('http');
const crypto = require('crypto');

const PORT = process.env.PORT || 3000;

const server = http.createServer((req, res) => {
  res.writeHead(200, {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  res.end(JSON.stringify({ status: 'Chat server is running' }));
});

const wss = new WebSocket.Server({ server });

// Track all connected clients by WebSocket instance
const clients = new Map();

// Track active sessions by username (one session per user)
// Map<username, { ws, sessionId, deviceId, connectedAt, lastSeen, isConnected }>
const activeSessions = new Map();

const messages = new Map();

// Generate unique session ID
function generateSessionId() {
  return crypto.randomUUID();
}

function getConversationId(user1, user2) {
  return [user1, user2].sort().join('_');
}

function broadcastUserList() {
  const onlineUsers = Array.from(activeSessions.values())
    .filter(session => session.isConnected)
    .map(session => ({
      id: session.user.id,
      username: session.user.username,
      displayName: session.user.displayName,
      isOnline: true,
      lastSeen: session.lastSeen,
    }));

  const message = JSON.stringify({
    type: 'user_list',
    users: onlineUsers,
  });

  wss.clients.forEach(client => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(message);
    }
  });
}

function broadcastToOthers(sender, data) {
  const message = JSON.stringify(data);
  wss.clients.forEach(client => {
    if (client !== sender && client.readyState === WebSocket.OPEN) {
      client.send(message);
    }
  });
}

wss.on('connection', (ws, req) => {
  console.log('New connection from:', req.socket.remoteAddress);

  ws.on('message', (data) => {
    try {
      const parsed = JSON.parse(data);

      switch (parsed.type) {
        case 'auth':
          const username = parsed.user.username.trim().toLowerCase();
          const deviceId = parsed.deviceId || 'unknown_device';

          // Check if user already has an active session
          const existingSession = activeSessions.get(username);

          if (existingSession) {
            // If existing session is disconnected, clean it up and allow new login
            if (!existingSession.isConnected) {
              console.log(`User ${username} has disconnected session, clearing it for new login`);
              activeSessions.delete(username);
              // Fall through to create new session below
            } else if (existingSession.deviceId === deviceId) {
              // Same device reconnecting - allow it anytime
              console.log(`User ${username} reconnecting from same device (${deviceId})`);

              // Close old websocket if still open
              try {
                if (existingSession.ws.readyState === WebSocket.OPEN) {
                  existingSession.ws.close(1000, 'Reconnected from same device');
                }
              } catch (e) {
                // Ignore errors closing old connection
              }
              clients.delete(existingSession.ws);

              // Update session with new websocket
              existingSession.ws = ws;
              existingSession.isConnected = true;
              existingSession.lastSeen = new Date().toISOString();
              clients.set(ws, existingSession);

              // Notify client of successful reconnection
              ws.send(JSON.stringify({
                type: 'connected',
                user: existingSession.user,
                sessionId: existingSession.sessionId,
                reconnected: true,
              }));

              broadcastUserList();
              console.log(`User ${username} reconnected to session ${existingSession.sessionId}`);
              break; // Exit switch - session already exists
            } else {
              // Different device trying to use same username while session is active - kick existing
              console.log(`User ${username} logging in from different device, kicking previous session`);

              // Notify the existing session it's being kicked
              try {
                if (existingSession.ws.readyState === WebSocket.OPEN) {
                  existingSession.ws.send(JSON.stringify({
                    type: 'session_kicked',
                    message: 'You have been logged out because someone else logged in with your username.',
                  }));
                  existingSession.ws.close(1000, 'Logged in from another device');
                }
              } catch (e) {
                // Ignore errors
              }
              clients.delete(existingSession.ws);
              activeSessions.delete(username);
              // Fall through to create new session below
            }
          }

          // Create new session
          const sessionId = generateSessionId();
          const user = {
            id: parsed.user.id,
            username: username,
            displayName: parsed.user.displayName,
          };

          const sessionData = {
            user,
            ws,
            sessionId,
            deviceId,
            connectedAt: new Date().toISOString(),
            lastSeen: new Date().toISOString(),
            isConnected: true,
          };

          clients.set(ws, sessionData);
          activeSessions.set(username, sessionData);

          ws.send(JSON.stringify({
            type: 'connected',
            user: user,
            sessionId: sessionId,
          }));

          broadcastUserList();

          console.log(`User ${user.username} connected with session ${sessionId}. Total connections: ${clients.size}`);
          break;

        case 'message':
          const messageData = {
            id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            from: parsed.from,
            to: parsed.to,
            content: parsed.content,
            timestamp: new Date().toISOString(),
            read: false,
          };

          const conversationId = getConversationId(parsed.from, parsed.to);
          if (!messages.has(conversationId)) {
            messages.set(conversationId, []);
          }
          messages.get(conversationId).push(messageData);

          wss.clients.forEach(client => {
            if (client.readyState === WebSocket.OPEN) {
              const clientData = clients.get(client);
              if (clientData &&
                  (clientData.user.username === parsed.to ||
                   clientData.user.username === parsed.from)) {
                client.send(JSON.stringify({
                  type: 'message',
                  message: messageData,
                }));
              }
            }
          });
          break;

        case 'typing':
          wss.clients.forEach(client => {
            if (client.readyState === WebSocket.OPEN) {
              const clientData = clients.get(client);
              if (clientData && clientData.user.username === parsed.to) {
                client.send(JSON.stringify({
                  type: 'typing',
                  from: parsed.from,
                  to: parsed.to,
                  isTyping: parsed.isTyping,
                }));
              }
            }
          });
          break;

        case 'ping':
          ws.send(JSON.stringify({ type: 'pong' }));
          break;

        case 'logout':
          // Explicit logout - remove from active sessions immediately
          const logoutData = clients.get(ws);
          if (logoutData) {
            console.log(`User ${logoutData.user.username} logged out explicitly`);
            clients.delete(ws);
            activeSessions.delete(logoutData.user.username);
            broadcastUserList();
            ws.close(1000, 'User logged out');
          }
          break;
      }
    } catch (err) {
      console.error('Error parsing message:', err);
    }
  });

  ws.on('close', () => {
    const clientData = clients.get(ws);
    if (clientData) {
      console.log(`User ${clientData.user.username} disconnected from session ${clientData.sessionId}`);
      clients.delete(ws);

      // Mark session as disconnected but keep it for reconnection
      const existingSession = activeSessions.get(clientData.user.username);
      if (existingSession && existingSession.sessionId === clientData.sessionId) {
        existingSession.isConnected = false;
        existingSession.lastSeen = new Date().toISOString();
        broadcastUserList();
        console.log(`User ${clientData.user.username} session preserved for reconnection`);
      }
    }
  });

  ws.on('error', (err) => {
    console.error('WebSocket error:', err);
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`
  ╔════════════════════════════════════════════════════════╗
  ║           Chat Server is Running!                       ║
  ╠════════════════════════════════════════════════════════╣
  ║  WebSocket URL: ws://0.0.0.0:${PORT}                     ║
  ║  HTTP URL:     http://0.0.0.0:${PORT}                    ║
  ║                                                         ║
  ║  To connect from your app:                              ║
  ║  - iOS Simulator:   ws://localhost:${PORT}              ║
  ║  - Android Emulator: ws://10.0.2.2:${PORT}              ║
  ║  - Physical Device:  ws://YOUR_COMPUTER_IP:${PORT}      ║
  ╚════════════════════════════════════════════════════════╝
  `);
});

#!/usr/bin/env node
/**
 * Simple test client for the chat server
 * Usage: node test-client.js <username>
 * Example: node test-client.js alice
 */

const WebSocket = require('ws');

const WS_URL = 'ws://localhost:3000';
const username = process.argv[2] || 'test_user';

console.log(`Connecting as ${username}...`);

const ws = new WebSocket(WS_URL);

ws.on('open', () => {
  console.log('✅ Connected to server');

  // Authenticate
  ws.send(JSON.stringify({
    type: 'auth',
    user: {
      id: `user_${Date.now()}`,
      username: username,
      displayName: username.charAt(0).toUpperCase() + username.slice(1),
    },
  }));
});

ws.on('message', (data) => {
  try {
    const msg = JSON.parse(data);

    switch (msg.type) {
      case 'connected':
        console.log('✅ Authenticated as:', msg.user.username);
        console.log('\n--- Commands ---');
        console.log('Type: "msg <username> <message>" to send a message');
        console.log('Type: "typing <username>" to send typing indicator');
        console.log('Type: "list" to see online users');
        console.log('Type: "quit" to exit');
        console.log('----------------\n');
        break;

      case 'user_list':
        console.log('📋 Online users:', msg.users.map(u => u.username).join(', '));
        break;

      case 'message':
        const m = msg.message;
        console.log(`📩 [${m.from} → ${m.to}]: ${m.content}`);
        break;

      case 'typing':
        console.log(`✏️  ${msg.from} is typing...`);
        break;

      default:
        console.log('📨 Received:', msg.type, msg);
    }
  } catch (err) {
    console.log('📨 Raw message:', data.toString());
  }
});

ws.on('close', () => {
  console.log('\n❌ Disconnected from server');
  process.exit(0);
});

ws.on('error', (err) => {
  console.error('❌ Error:', err.message);
  process.exit(1);
});

// Read commands from stdin
process.stdin.setEncoding('utf8');
process.stdin.on('data', (input) => {
  const line = input.trim();
  const parts = line.split(' ');
  const command = parts[0];

  switch (command) {
    case 'msg':
      if (parts.length >= 3) {
        const to = parts[1];
        const content = parts.slice(2).join(' ');
        ws.send(JSON.stringify({
          type: 'message',
          from: username,
          to: to,
          content: content,
        }));
        console.log(`📤 Sent to ${to}: ${content}`);
      } else {
        console.log('Usage: msg <username> <message>');
      }
      break;

    case 'typing':
      if (parts.length >= 2) {
        const to = parts[1];
        ws.send(JSON.stringify({
          type: 'typing',
          from: username,
          to: to,
          isTyping: true,
        }));
        setTimeout(() => {
          ws.send(JSON.stringify({
            type: 'typing',
            from: username,
            to: to,
            isTyping: false,
          }));
        }, 2000);
      } else {
        console.log('Usage: typing <username>');
      }
      break;

    case 'list':
      ws.send(JSON.stringify({ type: 'ping' }));
      break;

    case 'quit':
    case 'exit':
      ws.close();
      break;

    default:
      console.log('Unknown command. Available: msg, typing, list, quit');
  }
});

console.log('Press Ctrl+C to exit\n');

import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from './AuthContext';

const WebSocketContext = createContext(null);

// Module-level flags to prevent duplicate connections across re-renders
let globalConnectionLock = false;
let currentWsInstance = null;

// WebSocket Server URL - Change based on your platform:
// Web Browser:        ws://localhost:3000      (works for web testing)
// iOS Simulator:      ws://localhost:3000      (or use actual IP below)
// Android Emulator:   ws://10.0.2.2:3000
// Physical Device:    ws://192.168.31.58:3000 (same WiFi)
// Production Server:  wss://your-server.com
const WS_URL = Platform.OS === 'web'
  ? 'ws://localhost:3000'       // Web: use localhost
  : Platform.OS === 'ios'
    ? 'ws://192.168.31.58:3000' // iOS: use actual IP (change for your network)
    : 'ws://10.0.2.2:3000';     // Android: use 10.0.2.2

// Generate or retrieve device ID
const DEVICE_ID_KEY = 'chat_device_id';

async function getDeviceId() {
  try {
    let deviceId = await AsyncStorage.getItem(DEVICE_ID_KEY);
    if (!deviceId) {
      deviceId = `device_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      await AsyncStorage.setItem(DEVICE_ID_KEY, deviceId);
    }
    return deviceId;
  } catch (err) {
    console.error('Error getting device ID:', err);
    return `device_${Date.now()}`;
  }
}

class RealWebSocketService {
  constructor() {
    this.listeners = new Map();
    this.ws = null;
    this.connected = false;
    this.connecting = false;
    this.currentUser = null;
    this.reconnectTimeout = null;
    this.sessionKicked = false;
    this.intentionallyDisconnecting = false;
  }

  async connect(user) {
    // Global lock - prevent any duplicate connections
    if (globalConnectionLock) {
      console.log('Global connection lock active, skipping');
      return;
    }

    // Already connected with the SAME user - skip
    if (this.connected && this.ws?.readyState === WebSocket.OPEN) {
      if (this.currentUser?.username === user?.username) {
        console.log('Already connected as same user, skipping');
        return;
      }
      // Different user - disconnect first then continue
      console.log('Switching users, disconnecting old session first');
      this.disconnect();
    }

    // Already trying to connect
    if (this.connecting) {
      console.log('Connection already in progress, skipping');
      return;
    }

    // Acquire global lock
    globalConnectionLock = true;
    this.connecting = true;

    // Clear any pending reconnect timer
    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
      this.reconnectTimeout = null;
    }

    // Reset any old session state before starting new connection
    this.sessionKicked = false;
    this.intentionallyDisconnecting = false;
    this.currentUser = user;

    // Clean up any existing socket silently (don't let it trigger reconnect)
    if (this.ws) {
      const oldWs = this.ws;
      this.ws = null;
      try {
        oldWs.close();
      } catch (e) {
        // Ignore
      }
    }

    try {
      console.log('Creating new WebSocket connection...');
      this.ws = new WebSocket(WS_URL);
      const deviceId = await getDeviceId();

      this.ws.onopen = () => {
        console.log('WebSocket connected');
        this.connected = true;
        this.connecting = false;
        globalConnectionLock = false;
        currentWsInstance = this.ws;
        this.emit('connected', { user });

        this.ws.send(JSON.stringify({
          type: 'auth',
          deviceId: deviceId,
          user: {
            id: user.id,
            username: user.username,
            displayName: user.displayName,
          },
        }));
      };

      this.ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          this.handleMessage(data);
        } catch (err) {
          console.error('Error parsing message:', err);
        }
      };

      this.ws.onclose = () => {
        console.log('WebSocket disconnected');
        this.connected = false;
        this.connecting = false;
        globalConnectionLock = false;
        this.emit('disconnected', {});
        // Only schedule reconnect if not intentionally disconnecting and not already connecting
        if (!this.intentionallyDisconnecting && !this.connecting) {
          this.scheduleReconnect();
        }
      };

      this.ws.onerror = (error) => {
        this.connecting = false;
        globalConnectionLock = false;
        // Don't emit errors if we're intentionally disconnecting
        if (!this.intentionallyDisconnecting) {
          console.error('WebSocket error:', error);
          this.emit('error', error);
        }
      };
    } catch (err) {
      this.connecting = false;
      globalConnectionLock = false;
      console.error('Error connecting:', err);
      this.scheduleReconnect();
    }
  }

  scheduleReconnect() {
    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
    }

    // Don't reconnect if session was kicked or already connecting
    if (this.sessionKicked) {
      console.log('Session was kicked, not reconnecting');
      return;
    }
    if (this.connecting) {
      console.log('Already connecting, skipping reconnect');
      return;
    }

    // Capture the current user at the time of scheduling
    const userToReconnect = this.currentUser;
    if (!userToReconnect) {
      console.log('No user to reconnect for');
      return;
    }

    this.reconnectTimeout = setTimeout(() => {
      // Only reconnect if the user hasn't changed since we scheduled this
      if (this.currentUser?.username !== userToReconnect.username) {
        console.log('User changed since reconnect was scheduled, aborting');
        return;
      }
      if (!this.connected && !this.sessionKicked && !this.connecting) {
        console.log('Attempting to reconnect...');
        this.connect(this.currentUser);
      }
    }, 3000);
  }

  handleMessage(data) {
    switch (data.type) {
      case 'connected':
        this.emit('connected', data);
        break;
      case 'auth_error':
        // Server rejected the connection (username already in use)
        this.emit('auth_error', data);
        break;
      case 'login_rejected':
        // User already logged in from another device
        this.sessionKicked = true;
        this.emit('login_rejected', data);
        break;
      case 'session_kicked':
        // User logged in from another device/browser
        this.sessionKicked = true;
        this.emit('session_kicked', data);
        break;
      case 'user_list':
        if (data.users) {
          data.users.forEach(user => {
            if (user.username !== this.currentUser?.username) {
              this.emit('user_online', user);
            }
          });
        }
        break;
      case 'user_online':
        this.emit('user_online', data.user);
        break;
      case 'user_offline':
        this.emit('user_offline', { username: data.user?.username });
        break;
      case 'message':
        this.emit('message', data.message);
        break;
      case 'typing':
        this.emit('typing', {
          from: data.from,
          to: data.to,
          isTyping: data.isTyping,
        });
        break;
      default:
        break;
    }
  }

  disconnect() {
    this.intentionallyDisconnecting = true;
    this.connecting = false;
    globalConnectionLock = false;
    currentWsInstance = null;

    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
      this.reconnectTimeout = null;
    }
    if (this.ws) {
      try {
        this.ws.close();
      } catch (e) {
        // Ignore
      }
      this.ws = null;
    }
    this.connected = false;
    this.currentUser = null;

    // Reset flag after a short delay to allow for page reload
    setTimeout(() => {
      this.intentionallyDisconnecting = false;
    }, 100);
  }

  sendMessage(to, content) {
    if (this.ws && this.connected) {
      this.ws.send(JSON.stringify({
        type: 'message',
        from: this.currentUser.username,
        to,
        content,
      }));
    }
  }

  sendTyping(to, isTyping) {
    if (this.ws && this.connected) {
      this.ws.send(JSON.stringify({
        type: 'typing',
        from: this.currentUser.username,
        to,
        isTyping,
      }));
    }
  }

  logout() {
    // Send explicit logout to server before closing
    if (this.ws && this.connected) {
      try {
        this.ws.send(JSON.stringify({
          type: 'logout',
          username: this.currentUser?.username,
        }));
      } catch (e) {
        // Ignore send errors during logout
      }
    }
    // Small delay to let logout message reach server
    setTimeout(() => {
      this.disconnect();
    }, 100);
  }

  on(event, callback) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event).add(callback);

    return () => {
      this.listeners.get(event)?.delete(callback);
    };
  }

  emit(event, data) {
    this.listeners.get(event)?.forEach(callback => callback(data));
  }
}

const wsService = new RealWebSocketService();

export const WebSocketProvider = ({ children }) => {
  const { user, isAuthenticated, logout, messages, updateMessages } = useAuth();
  const [connected, setConnected] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [typingUsers, setTypingUsers] = useState(new Map());
  const [sessionKickedReason, setSessionKickedReason] = useState(null);
  const listenersRef = useRef([]);

  useEffect(() => {
    if (isAuthenticated && user) {
      wsService.connect(user);

      listenersRef.current = [
        wsService.on('connected', () => {
          setConnected(true);
          setSessionKickedReason(null);
        }),
        wsService.on('auth_error', (data) => {
          // Server rejected auth - username already in use
          // Trigger logout with the error message
          logout('auth_error', data.message || 'This username is already logged in. Please choose a different username.');
        }),
        wsService.on('login_rejected', (data) => {
          // User already logged in from another device
          setSessionKickedReason(data.message);
          setConnected(false);
          // Trigger logout with the rejection reason
          logout('login_rejected', data.message);
        }),
        wsService.on('disconnected', () => {
          setConnected(false);
          setOnlineUsers([]);
        }),
        wsService.on('session_kicked', (data) => {
          // User logged in from another device
          setSessionKickedReason(data.message);
          setConnected(false);
          // Trigger logout with the kick reason
          logout('session_kicked', data.message);
        }),
        wsService.on('user_online', (newUser) => {
          setOnlineUsers(prev => {
            const exists = prev.find(u => u.username === newUser.username);
            if (exists) {
              return prev.map(u =>
                u.username === newUser.username ? { ...u, ...newUser } : u
              );
            }
            return [...prev, newUser];
          });
        }),
        wsService.on('user_offline', ({ username }) => {
          setOnlineUsers(prev => prev.filter(u => u.username !== username));
        }),
        wsService.on('message', (message) => {
          updateMessages(prev => {
            const conversationId = [message.from, message.to].sort().join('_');
            const conversationMessages = prev.get(conversationId) || [];
            const newMessages = new Map(prev);
            newMessages.set(conversationId, [...conversationMessages, message]);
            return newMessages;
          });
        }),
        wsService.on('typing', ({ from, to, isTyping }) => {
          if (to === user.username) {
            setTypingUsers(prev => {
              const newTyping = new Map(prev);
              if (isTyping) {
                newTyping.set(from, { from, isTyping, timestamp: Date.now() });
              } else {
                newTyping.delete(from);
              }
              return newTyping;
            });
          }
        }),
      ];
    } else {
      // Don't send logout on page reload - just disconnect silently
      wsService.disconnect();
      setConnected(false);
      setOnlineUsers([]);
      listenersRef.current.forEach(unsubscribe => unsubscribe?.());
      listenersRef.current = [];
    }

    return () => {
      listenersRef.current.forEach(unsubscribe => unsubscribe?.());
    };
  }, [isAuthenticated, user, logout, updateMessages]);

  const sendMessage = useCallback((to, content) => {
    // Send to server - server will broadcast it back
    // We DON'T add locally here because the server sends it back to all clients
    wsService.sendMessage(to, content);
  }, [user]);

  const sendTyping = useCallback((to, isTyping) => {
    wsService.sendTyping(to, isTyping);
  }, []);

  const getMessagesForUser = useCallback((username) => {
    if (!user) return [];
    const conversationId = [user.username, username].sort().join('_');
    return messages.get(conversationId) || [];
  }, [user, messages]);

  const isUserTyping = useCallback((username) => {
    return typingUsers.has(username);
  }, [typingUsers]);

  const value = {
    connected,
    onlineUsers,
    sendMessage,
    sendTyping,
    getMessagesForUser,
    isUserTyping,
  };

  return (
    <WebSocketContext.Provider value={value}>
      {children}
    </WebSocketContext.Provider>
  );
};

export const useWebSocket = () => {
  const context = useContext(WebSocketContext);
  if (!context) {
    throw new Error('useWebSocket must be used within a WebSocketProvider');
  }
  return context;
};

# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a real-time chat application with a React Native/Expo client and a Node.js WebSocket server.

- **Client**: React Native app using Expo SDK, React Navigation, and Context API for state management
- **Server**: Node.js WebSocket server using the `ws` library

## Common Commands

### Client (Root Directory)

```bash
# Start Expo development server (choose platform interactively)
npm start

# Run on specific platforms
npm run web      # Run in browser (best for testing multiple users)
npm run ios      # Run on iOS simulator (macOS only)
npm run android  # Run on Android emulator

# Clear cache and start
npx expo start -c
```

### Server (`/server` directory)

```bash
cd server

# Install dependencies (first time only)
npm install

# Start the server
npm start        # Standard start
npm run dev      # Start with auto-reload (Node.js --watch)

# Run test client
npm test         # Runs test-client.js
```

### Development Workflow (Full Stack)

To run the complete application:

1. **Terminal 1**: Start the server
   ```bash
   cd server && npm start
   ```

2. **Terminal 2**: Start the client
   ```bash
   npm run web
   ```

3. **Testing multi-user**: Open `http://localhost:8081` in two browser tabs, sign in as different users

## Architecture

### State Management

The app uses React Context for state management with two main contexts:

| Context | File | Purpose |
|---------|------|---------|
| `AuthContext` | `src/context/AuthContext.js` | User authentication, login/logout, session persistence via AsyncStorage |
| `WebSocketContext` | `src/context/WebSocketContext.js` | Real-time messaging, online users, typing indicators |

Both contexts follow the same pattern:
- Provider wraps the app in `App.js`
- Custom hook (`useAuth`, `useWebSocket`) for consuming context
- Persisted state via AsyncStorage (cross-platform)

### Navigation

Stack-based navigation in `src/navigation/index.js`:
- `SignInScreen` → unauthenticated route
- `OnlineUsersScreen` → authenticated, shows online users list
- `ChatScreen` → authenticated, one-to-one chat with a specific user

Navigation state depends on `isAuthenticated` from `AuthContext`.

### WebSocket Communication

The client-server communication uses a custom protocol over WebSocket:

**Client → Server messages:**
- `auth`: Authenticate with `{ deviceId, user }`
- `message`: Send chat message `{ to, content }`
- `typing`: Send typing indicator `{ to, isTyping }`

**Server → Client messages:**
- `connected`: Acknowledge connection with session ID
- `session_kicked`: Notify user logged in from another device
- `user_list`: Broadcast online users list
- `user_online`/`user_offline`: User presence updates
- `message`: Incoming chat message
- `typing`: Typing indicator from another user

### Session Management

- Sessions are stored by username (one session per user)
- Device ID prevents kicking same-user sessions on same device (allows multiple tabs)
- Different devices with same username kick previous sessions
- Cross-tab synchronization on web via `localStorage` + `storage` event

## Platform-Specific Configuration

### WebSocket URL (`src/context/WebSocketContext.js`)

The `WS_URL` must be configured per platform:

| Platform | WS_URL Value |
|----------|-------------|
| Web Browser | `ws://localhost:3000` |
| iOS Simulator | `ws://localhost:3000` |
| Android Emulator | `ws://10.0.2.2:3000` |
| Physical Device | `ws://YOUR_COMPUTER_IP:3000` |

Current implementation auto-detects platform but physical device IP must be manually set.

## Key Files

```
ChatApp/
├── App.js                      # Entry point, providers setup
├── src/
│   ├── components/             # Reusable UI components
│   │   ├── ChatBubble.js       # Message bubble with left/right alignment
│   │   ├── ChatInput.js        # Input with typing indicator trigger
│   │   ├── UserListItem.js     # Online user row
│   │   └── index.js            # Barrel exports
│   ├── constants/
│   │   └── theme.js            # COLORS, FONTS, SPACING, SHADOWS
│   ├── context/                # React Context providers
│   ├── navigation/             # Stack navigator setup
│   ├── screens/                # Screen components
│   │   ├── SignInScreen.js
│   │   ├── OnlineUsersScreen.js
│   │   └── ChatScreen.js
│   └── utils/                  # Helper functions
│       ├── validation.js       # Username validation
│       └── dateUtils.js        # Message timestamp formatting
└── server/
    ├── index.js                # WebSocket server entry
    ├── test-client.js          # Command-line test client
    └── package.json
```

## Styling

All styling uses React Native's `StyleSheet` with values from `src/constants/theme.js`:
- `COLORS.primary` - Indigo brand color
- `COLORS.success` - Green for online indicator
- `COLORS.danger` - Red for errors
- `FONTS.size.*` - Font size scale
- `SPACING.*` - Consistent spacing values
- `SHADOWS.*` - Elevation shadows for cards

## Server Deployment

See `SERVER_SETUP.md` for deployment options:
- Cloud VPS (DigitalOcean, AWS)
- Heroku
- Railway/Render

Production considerations: use WSS (WebSocket Secure), add JWT authentication, persist messages to database.

## Troubleshooting

- **"Cannot connect to server"**: Verify server is running and `WS_URL` matches your platform
- **Android Emulator**: Use `10.0.2.2` instead of `localhost`
- **Physical Device**: Use computer's actual IP address, ensure same WiFi network
- **Cache issues**: Run `npx expo start -c` to clear Expo cache

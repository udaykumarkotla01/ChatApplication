# ChatWorld - Real-Time Chat Application

A modern, real-time chat application built with React Native and Expo that works on both mobile and web.

![ChatWorld App](screenshots/app-preview.png)

## Features

### Authentication
- Guest login with username (no password required)
- Username validation (unique, 3-20 characters, alphanumeric + underscores)
- Error handling for taken usernames

### Chat Features
- One-to-one messaging
- Real-time message delivery
- Chat bubbles with left/right alignment
- Timestamps on messages
- Auto-scroll to latest message
- Typing indicators
- Online/offline status indicators

### User Experience
- Clean, modern, minimal design
- Responsive for mobile and web
- Loading states
- Empty states
- Connection status indicator
- Smooth animations

## Screens

| Screen | Description |
|--------|-------------|
| **SignInScreen** | Username input with validation |
| **OnlineUsersScreen** | List of currently online users |
| **ChatScreen** | One-to-one chat interface |

See [SCREENSHOTS.md](SCREENSHOTS.md) for detailed screen mockups.

## Tech Stack

- **React Native** - Cross-platform mobile framework
- **Expo** - Development platform for React Native
- **React Navigation** - Navigation library
- **Context API** - State management
- **Mock WebSocket** - Real-time communication (replaceable with real backend)

## Project Structure

```
ChatApp/
├── App.js                      # Main app entry
├── package.json                # Dependencies
├── app.json                    # Expo config
├── README.md                   # This file
├── SCREENSHOTS.md              # Screen mockups and UI guide
└── src/
    ├── components/             # Reusable UI components
    │   ├── ChatBubble.js       # Message bubble component
    │   ├── ChatInput.js        # Message input with typing indicator
    │   ├── EmptyState.js       # Empty state placeholder
    │   ├── LoadingSpinner.js   # Loading indicator
    │   ├── OnlineIndicator.js  # Green/red status dot
    │   ├── TypingIndicator.js  # Animated typing dots
    │   ├── UserListItem.js     # User list row item
    │   └── index.js            # Component exports
    ├── constants/
    │   └── theme.js            # Colors, spacing, fonts
    ├── context/
    │   ├── AuthContext.js       # Authentication state
    │   └── WebSocketContext.js # Real-time messaging
    ├── navigation/
    │   └── index.js            # Stack navigation setup
    ├── screens/
    │   ├── SignInScreen.js     # Login screen
    │   ├── OnlineUsersScreen.js # Online users list
    │   ├── ChatScreen.js       # Chat interface
    │   └── index.js            # Screen exports
    └── utils/
        ├── dateUtils.js        # Date formatting helpers
        └── validation.js       # Username validation
```

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Expo CLI (`npm install -g expo-cli`)

### Installation

1. **Clone or navigate to the project:**
```bash
cd ChatApp
```

2. **Install dependencies:**
```bash
npm install
```

3. **Start the development server:**

For **Web**:
```bash
npm run web
# or
npx expo start --web
```

For **iOS Simulator** (macOS only):
```bash
npm run ios
# or
npx expo start --ios
```

For **Android Emulator**:
```bash
npm run android
# or
npx expo start --android
```

4. **Open the app:**
- Web: Opens automatically in browser
- Mobile: Scan the QR code with Expo Go app

## User Flow

```
┌─────────────┐     ┌──────────────────┐     ┌──────────────┐
│   Sign In   │────▶│   Online Users   │────▶│    Chat      │
│   Screen    │     │     Screen       │     │   Screen     │
└─────────────┘     └──────────────────┘     └──────────────┘
      │                      │                       │
      │                      │                       │
   Enter                Select a user         Send/Receive
 username              to start chatting        messages
```

## Architecture

### State Management

| Context | Purpose |
|---------|---------|
| **AuthContext** | User authentication, login/logout, username validation |
| **WebSocketContext** | Real-time messaging, user presence, typing indicators |

### Data Flow

```
User Input → AuthContext → WebSocketContext → UI Update
                ↓                ↓
           Validation      Mock WebSocket
                              Service
```

## Customization

### Theme

Edit `src/constants/theme.js` to customize the look:

```javascript
export const COLORS = {
  primary: '#6366F1',      // Change primary color
  success: '#10B981',      // Change online indicator color
  danger: '#EF4444',       // Change error color
  // ... more colors
};
```

### WebSocket Backend

Replace the `MockWebSocketService` in `src/context/WebSocketContext.js` with a real WebSocket:

```javascript
// Example with real WebSocket
const ws = new WebSocket('wss://your-backend.com/ws');

ws.onopen = () => console.log('Connected');
ws.onmessage = (e) => handleMessage(JSON.parse(e.data));
ws.send(JSON.stringify(message));
```

## Available Scripts

| Command | Description |
|---------|-------------|
| `npm start` | Start Expo development server |
| `npm run web` | Run in browser |
| `npm run ios` | Run in iOS simulator |
| `npm run android` | Run in Android emulator |

## Screenshots

See [SCREENSHOTS.md](SCREENSHOTS.md) for detailed UI mockups showing:
- Sign In screen with validation states
- Online Users list with avatars and status
- Chat screen with messages and typing indicator

## Browser Support

- Chrome 80+
- Firefox 75+
- Safari 13.1+
- Edge 80+

## Mobile Support

- iOS 13+
- Android 5.0+ (API level 21)

## License

MIT License - feel free to use this for personal or commercial projects.

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## Support

If you encounter any issues:
1. Check [Expo documentation](https://docs.expo.dev/)
2. Ensure all dependencies are installed
3. Clear cache: `npx expo start -c`
# ChatApplication

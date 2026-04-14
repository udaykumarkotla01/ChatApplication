# Chat Server Setup Guide

This guide will help you set up the real-time chat server and test it with 2+ users.

---

## Architecture

```
┌─────────────────┐      WebSocket       ┌─────────────────┐
│   Device 1      │◄─────────────────────►│                 │
│  (iPhone/App)   │                        │   Chat Server   │
└─────────────────┘                        │   (Node.js)     │
                                           │   Port 3000     │
┌─────────────────┐      WebSocket       │                 │
│   Device 2      │◄─────────────────────►│                 │
│  (Android/Web)  │                        └─────────────────┘
└─────────────────┘
```

---

## Quick Start (3 Steps)

### Step 1: Start the Server

```bash
# Navigate to server folder
cd server

# Install dependencies (first time only)
npm install

# Start the server
npm start
```

You should see:
```
╔════════════════════════════════════════════════════════╗
║           Chat Server is Running!                       ║
╠════════════════════════════════════════════════════════╣
║  WebSocket URL: ws://localhost:3000                     ║
║  HTTP URL:     http://localhost:3000                    ║
╚════════════════════════════════════════════════════════╝
```

### Step 2: Update Client Connection URL

Edit `src/context/WebSocketContext.js` and change `WS_URL` based on your setup:

| Platform | WS_URL Value |
|----------|-------------|
| iOS Simulator | `ws://localhost:3000` |
| Android Emulator | `ws://10.0.2.2:3000` |
| Physical Device (same WiFi) | `ws://YOUR_COMPUTER_IP:3000` |
| Web Browser | `ws://localhost:3000` |

To find your computer's IP:
- **Mac/Linux**: `ifconfig` or `ip addr`
- **Windows**: `ipconfig`

### Step 3: Run the App

```bash
# In project root (new terminal)
npm start

# For web testing (easiest for 2 users)
npm run web
```

---

## Testing with 2 Users

### Option A: Two Browser Tabs (Easiest)

1. Open `http://localhost:8081` in two browser tabs
2. In Tab 1: Sign in as "alice"
3. In Tab 2: Sign in as "bob"
4. Both users will see each other in the Online Users list
5. Click on a user to start chatting!

### Option B: Emulator + Browser

1. Start Android emulator: `npm run android`
2. Update WS_URL to `ws://10.0.2.2:3000`
3. Open web version: `npm run web`
4. Sign in as different users on each

### Option C: Two Physical Devices (Real World)

1. Make sure both devices are on the **same WiFi network**
2. Find your computer's local IP address:
   ```bash
   # Mac
   ifconfig | grep "inet " | grep -v 127.0.0.1

   # Windows
   ipconfig
   ```
3. Update `WS_URL` in WebSocketContext.js:
   ```javascript
   const WS_URL = 'ws://192.168.1.100:3000';  // Your IP
   ```
4. Build and install on both devices

---

## Server Configuration

### Environment Variables

Create a `.env` file in the `server/` folder:

```env
PORT=3000
```

### Changing the Port

```bash
# Linux/Mac
PORT=8080 npm start

# Windows
set PORT=8080 && npm start
```

---

## Deploying Your Own Server

### Option 1: Cloud VPS (DigitalOcean, AWS, etc.)

1. **Create a VPS** (Ubuntu 20.04+ recommended)
2. **SSH into your server**:
   ```bash
   ssh root@your-server-ip
   ```
3. **Install Node.js**:
   ```bash
   curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
   sudo apt-get install -y nodejs
   ```
4. **Upload server files** (from your local machine):
   ```bash
   scp -r server root@your-server-ip:/root/chat-server
   ```
5. **Start the server**:
   ```bash
   cd /root/chat-server
   npm install
   npm start
   ```
6. **Update client** with your server URL:
   ```javascript
   const WS_URL = 'ws://your-server-ip:3000';
   ```

### Option 2: Heroku (Free Tier)

1. **Create `Procfile`** in server folder:
   ```
   web: node index.js
   ```
2. **Deploy**:
   ```bash
   cd server
   git init
   git add .
   git commit -m "Initial commit"
   heroku create your-chat-app
   git push heroku main
   ```
3. **Update client**:
   ```javascript
   const WS_URL = 'wss://your-chat-app.herokuapp.com';
   ```

### Option 3: Railway/Render (Easiest)

1. Push server code to GitHub
2. Connect Railway/Render to your repo
3. Set environment variable: `PORT=3000`
4. Deploy and get your URL
5. Update client with the provided URL

---

## Troubleshooting

### "Cannot connect to server"

1. Check server is running: `curl http://localhost:3000`
2. Verify WS_URL matches your platform (see table above)
3. Check firewall settings
4. For physical devices: ensure same WiFi network

### "Connection refused"

- If using Android Emulator: use `10.0.2.2` not `localhost`
- If using physical device: use computer's actual IP, not `localhost`

### Messages not showing

1. Check both users are shown as "Online"
2. Verify different usernames for each user
3. Check browser console for errors

### Server won't start

```bash
# Check if port is in use
lsof -i :3000    # Mac/Linux
netstat -ano | findstr :3000   # Windows

# Kill existing process or use different port
PORT=3001 npm start
```

---

## Features

- Real-time messaging between users
- Online user list updates automatically
- Typing indicators
- Message history per conversation
- Auto-reconnect on disconnect
- Multiple platform support (iOS, Android, Web)

---

## Production Considerations

For a production deployment, consider:

1. **Use WSS (WebSocket Secure)** instead of WS
2. **Add authentication** (JWT tokens)
3. **Use Redis** for scaling across multiple servers
4. **Add rate limiting** to prevent spam
5. **Persist messages** to a database (MongoDB/PostgreSQL)
6. **Use PM2** for process management
7. **Set up monitoring** (status checks)

---

## Commands Cheat Sheet

| Task | Command |
|------|---------|
| Start server | `cd server && npm start` |
| Start dev mode (auto-reload) | `cd server && npm run dev` |
| Run app (iOS) | `npm run ios` |
| Run app (Android) | `npm run android` |
| Run app (Web) | `npm run web` |
| Find IP (Mac) | `ifconfig \| grep inet` |
| Find IP (Windows) | `ipconfig` |

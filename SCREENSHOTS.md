# ChatWorld - Screen Mockups & UI Guide

This document provides visual mockups and detailed descriptions of all screens in the ChatWorld application.

---

## 📱 Screen 1: Sign In

### Layout

```
┌─────────────────────────────────────────┐
│                                         │
│            💬 (Logo Icon)               │
│                                         │
│         Welcome to ChatWorld            │
│    Enter a username to start chatting   │
│                                         │
│  ┌───────────────────────────────────┐  │
│  │  USERNAME                         │  │
│  │  ┌─────────────────────────────┐  │  │
│  │  │ Enter your username         │  │  │
│  │  └─────────────────────────────┘  │  │
│  └───────────────────────────────────┘  │
│                                         │
│  ┌───────────────────────────────────┐  │
│  │          Sign In                  │  │
│  └───────────────────────────────────┘  │
│                                         │
│  No password required. Just pick a      │
│  unique username!                       │
│                                         │
└─────────────────────────────────────────┘
```

### Features
- **Logo**: Purple circle with chat bubble emoji
- **Title**: "Welcome to ChatWorld"
- **Input Field**: Username with label
- **Sign In Button**: Purple primary button
- **Hint Text**: Informative message below button

### Validation States

#### Error State (Username taken)
```
┌─────────────────────────────────────────┐
│  ┌───────────────────────────────────┐  │
│  │  USERNAME                         │  │
│  │  ┌─────────────────────────────┐  │  │
│  │  │ johnsmith  (red border)     │  │  │
│  │  └─────────────────────────────┘  │  │
│  │  Username is already taken        │  │
│  └───────────────────────────────────┘  │
└─────────────────────────────────────────┘
```

#### Loading State
```
┌─────────────────────────────────────────┐
│  ┌───────────────────────────────────┐  │
│  │        Signing in...              │  │
│  │        [spinner]                  │  │
│  └───────────────────────────────────┘  │
└─────────────────────────────────────────┘
```

### Colors
| Element | Color |
|---------|-------|
| Background | `#F8FAFC` (light gray) |
| Primary Button | `#6366F1` (indigo) |
| Error | `#EF4444` (red) |
| Text | `#1E293B` (dark slate) |

---

## 📱 Screen 2: Online Users

### Layout (Loading State)

```
┌─────────────────────────────────────────┐
│  ┌─────┐  JohnDoe              Logout   │
│  │  J  │  ● Connected                    │
│  └─────┘                                │
│  ─────────────────────────────────────  │
│                                         │
│           Online Users                  │
│              [spinner]                    │
│                                         │
│                                         │
│                                         │
│                                         │
│                                         │
└─────────────────────────────────────────┘
```

### Layout (With Users)

```
┌─────────────────────────────────────────┐
│  ┌─────┐  JohnDoe              Logout   │
│  │  J  │  ● Connected                    │
│  └─────┘                                │
│  ─────────────────────────────────────  │
│                                         │
│  Online Users                    [3]    │
│                                         │
│  ┌───────────────────────────────────┐  │
│  │  ┌─────┐  Alice              ›   │  │
│  │  │  A  │  🟢 Online              │  │
│  │  └──●──┘                        │  │
│  └───────────────────────────────────┘  │
│                                         │
│  ┌───────────────────────────────────┐  │
│  │  ┌─────┐  Bob                 ›   │  │
│  │  │  B  │  🟢 Online              │  │
│  │  └──●──┘                        │  │
│  └───────────────────────────────────┘  │
│                                         │
│  ┌───────────────────────────────────┐  │
│  │  ┌─────┐  Charlie             ›   │  │
│  │  │  C  │  🟢 typing...           │  │
│  │  └──●──┘                        │  │
│  └───────────────────────────────────┘  │
│                                         │
└─────────────────────────────────────────┘
```

### User List Item Detail

```
┌─────────────────────────────────────────┐
│                                         │
│  ┌───────────────────────────────────┐  │
│  │                                   │  │
│  │  ┌─────┐  Username           ›   │  │
│  │  │  X  │  🟢 Status              │  │
│  │  └──●──┘                        │  │
│  │      ↑                            │  │
│  │   Green dot = Online              │  │
│  │                                   │  │
│  └───────────────────────────────────┘  │
│                                         │
└─────────────────────────────────────────┘
```

### Features
- **Header**: Current user avatar + name + connection status + logout
- **Count Badge**: Shows number of online users
- **User Cards**: Avatar (with online indicator) + name + status
- **Chevron**: Right arrow indicates tappable
- **Status Types**:
  - "Online" - User is connected
  - "typing..." - User is typing
  - "Offline" - User disconnected

### Empty State

```
┌─────────────────────────────────────────┐
│                                         │
│                  👥                     │
│                                         │
│              No one online              │
│    Wait for other users to join the     │
│                 chat                    │
│                                         │
└─────────────────────────────────────────┘
```

---

## 📱 Screen 3: Chat

### Layout (Empty State)

```
┌─────────────────────────────────────────┐
│  ←  ChatWorld            ┌─────┐        │
│                          │  A  │ Alice   │
│  ─────────────────────── └─────┘──────  │
│  ● Online                               │
│                                         │
│                                         │
│                                         │
│                  💭                     │
│                                         │
│      Start chatting with Alice          │
│   Send a message to begin the           │
│            conversation                 │
│                                         │
│                                         │
│                                         │
│  ─────────────────────────────────────  │
│  ┌─────────────────────────┐ ┌───────┐  │
│  │ Type a message...       │ │   ↑   │  │
│  └─────────────────────────┘ └───────┘  │
└─────────────────────────────────────────┘
```

### Layout (With Messages)

```
┌─────────────────────────────────────────┐
│  ←  ChatWorld            ┌─────┐        │
│                          │  A  │ Alice   │
│  ─────────────────────── └─────┘──────  │
│  ● Online                               │
│                                         │
│         Yesterday 2:30 PM               │
│                                         │
│  ┌─────────────────────────┐            │
│  │ Hey! How are you?   2:30│            │
│  └─────────────────────────┘            │
│            (Alice - left)               │
│                                         │
│            ┌─────────────────────────┐    │
│            │ I'm doing great!  2:31│    │
│            └─────────────────────────┘    │
│              (You - right - purple)       │
│                                         │
│  ┌─────────────────────────────────┐      │
│  │ That sounds interesting.   2:32│      │
│  │ Tell me more about it.         │      │
│  └─────────────────────────────────┘      │
│                                         │
│           ● ● ● (typing indicator)        │
│           Alice is typing...              │
│                                         │
│  ─────────────────────────────────────  │
│  ┌─────────────────────────┐ ┌───────┐  │
│  │ Type a message...       │ │   ↑   │  │
│  └─────────────────────────┘ └───────┘  │
└─────────────────────────────────────────┘
```

### Chat Bubble Detail

```
┌─────────────────────────────────────────┐
│                                         │
│  OTHER USER'S MESSAGE (Left):           │
│  ┌─────────────────────────┐            │
│  │ Message content here    │            │
│  │                2:30 PM  │            │
│  └─────────────────────────┘            │
│       ↑ rounded corners                 │
│       light gray bg                     │
│       dark text                         │
│                                         │
│  YOUR MESSAGE (Right):                │
│            ┌─────────────────────────┐  │
│            │ Message content here    │  │
│            │                2:31 PM  │  │
│            └─────────────────────────┘  │
│                 ↑ rounded corners       │
│                 purple bg               │
│                 white text              │
│                                         │
└─────────────────────────────────────────┘
```

### Typing Indicator Detail

```
┌─────────────────────────────────────────┐
│                                         │
│  ┌─────────────┐                        │
│  │             │                        │
│  │   ● ● ●     │  ← Animated dots      │
│  │             │     bouncing up/down    │
│  └─────────────┘                        │
│  Alice is typing...                     │
│                                         │
└─────────────────────────────────────────┘
```

### Features
- **Header**: Back button + user avatar/name + online status
- **Message Bubbles**: Left (other) / Right (you)
- **Timestamps**: Shown on each message
- **Date Separator**: Shows date when it changes
- **Typing Indicator**: Animated dots + label
- **Input Bar**: Text input + send button
- **Auto-scroll**: Automatically scrolls to newest message

---

## 🎨 Color Palette

### Primary Colors
| Name | Hex | Usage |
|------|-----|-------|
| Primary | `#6366F1` | Buttons, your chat bubbles, accents |
| Primary Dark | `#4F46E5` | Hover states, pressed states |
| Primary Light | `#EEF2FF` | Light backgrounds |
| Success | `#10B981` | Online indicator |
| Danger | `#EF4444` | Errors, offline indicator |

### Neutral Colors
| Name | Hex | Usage |
|------|-----|-------|
| Background | `#F8FAFC` | Screen backgrounds |
| Surface | `#FFFFFF` | Cards, inputs, bubbles |
| Text | `#1E293B` | Primary text |
| Text Secondary | `#64748B` | Secondary text |
| Text Muted | `#94A3B8` | Placeholders, hints |
| Border | `#E2E8F0` | Borders, dividers |

### Gradients
- **Header**: White surface with subtle shadow
- **Buttons**: Solid primary with shadow
- **Cards**: White with subtle shadow

---

## 📐 Spacing System

| Token | Value | Usage |
|-------|-------|-------|
| xs | 4px | Tight spacing, icon gaps |
| sm | 8px | Small gaps, inline spacing |
| md | 16px | Standard padding |
| lg | 24px | Large gaps, section spacing |
| xl | 32px | Extra large spacing |
| xxl | 48px | Section separators |

---

## 🔤 Typography

| Style | Size | Weight | Usage |
|-------|------|--------|-------|
| Title | 24px | Bold | Screen titles |
| Subtitle | 18px | Semi-bold | Card titles |
| Body | 16px | Normal | Message text |
| Caption | 14px | Normal | Status text |
| Small | 12px | Normal | Timestamps |
| Tiny | 10px | Normal | Badges |

---

## 📱 Responsive Behavior

### Mobile (< 768px)
- Full-width screens
- Bottom-aligned chat input
- Stack navigation with transitions

### Tablet/Desktop (>= 768px)
- Max-width container (600px)
- Centered content
- Same interactions, larger touch targets

---

## 🎯 Interactions

### Buttons
- **Default**: Solid purple, white text
- **Pressed**: Slightly darker purple
- **Disabled**: Gray background

### Cards/List Items
- **Default**: White background, subtle shadow
- **Pressed**: Slight opacity change
- **Active**: Same as default

### Inputs
- **Default**: White background, gray border
- **Focused**: Purple border
- **Error**: Red border, red error text below

---

## 📸 Screen Flow

```
┌─────────────┐
│   Sign In   │
│   Screen    │
└──────┬──────┘
       │ Enter username
       ▼
┌─────────────┐
│   Online    │
│   Users     │
└──────┬──────┘
       │ Tap user
       ▼
┌─────────────┐
│    Chat     │
│   Screen    │
└─────────────┘
```

---

*Note: These are mockups showing the intended design. Actual screenshots may vary slightly based on device and platform.*

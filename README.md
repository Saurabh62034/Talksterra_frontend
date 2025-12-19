# Frontend - Real-time Chat & Calling Platform

Next.js 14 frontend application with Socket.IO client and LiveKit integration.

## 🏗️ Architecture

### Pages/Components

- **`app/page.tsx`** - Main entry point, handles guest onboarding
- **`components/GuestOnboarding.tsx`** - Guest user onboarding form
- **`components/ChatInterface.tsx`** - Main chat interface with matching

### Libraries

- **`lib/socket.ts`** - Socket.IO client wrapper
- **`lib/api.ts`** - Axios API client
- **`app/types/index.ts`** - TypeScript type definitions

## 🚀 Setup

```bash
# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Configure .env with your API URLs

# Start development server
npm run dev
```

The application will be available at `http://localhost:3001`

## 🎨 Features

### Guest Onboarding
- Simple form to collect name, gender, country
- Data stored in localStorage
- Guest ID generated on client

### Chat Interface
- Real-time matching
- 1-to-1 chat messaging
- Typing indicators (ready for implementation)
- Connection status

### Call Interface
- Audio/video call support (ready for LiveKit integration)
- Call signaling via WebSocket

## 📱 User Flow

1. **Guest Onboarding:**
   - User enters name, gender, country
   - Guest session created on backend
   - Identity stored in localStorage

2. **Matching:**
   - User clicks "Find Someone to Chat"
   - Joins matchmaking queue
   - Matched with another available user

3. **Chatting:**
   - Real-time messaging via Socket.IO
   - Messages persisted in database
   - Typing indicators

4. **Calling:**
   - Initiate call via WebSocket
   - LiveKit token generated
   - WebRTC connection established

## 🔧 Configuration

Environment variables (`.env`):
- `NEXT_PUBLIC_API_URL` - Backend API URL
- `NEXT_PUBLIC_WS_URL` - WebSocket URL
- `NEXT_PUBLIC_LIVEKIT_URL` - LiveKit server URL

## 📚 Dependencies

- **next** - Next.js framework
- **react** - React library
- **socket.io-client** - Socket.IO client
- **livekit-client** - LiveKit WebRTC client
- **axios** - HTTP client
- **tailwindcss** - CSS framework

## 🎨 Styling

Uses Tailwind CSS for styling. Configuration in `tailwind.config.js`.

## 🧪 Development

```bash
# Development server with hot reload
npm run dev

# Build for production
npm run build

# Start production server
npm run start

# Lint code
npm run lint
```

## 📝 Code Structure

```
app/
├── layout.tsx          # Root layout
├── page.tsx            # Home page
├── globals.css         # Global styles
└── types/              # TypeScript types

components/
├── GuestOnboarding.tsx # Guest onboarding form
└── ChatInterface.tsx   # Main chat interface

lib/
├── socket.ts           # Socket.IO client
└── api.ts              # API client
```

## 🔌 Socket.IO Integration

The frontend connects to the backend WebSocket server and handles:
- Connection establishment
- Matchmaking events
- Chat messages
- Call signaling

See `lib/socket.ts` for implementation.

## 🎯 Future Enhancements

- Call UI components
- Typing indicators
- Message read receipts
- User presence indicators
- Reconnection handling
- Error boundaries
- Loading states





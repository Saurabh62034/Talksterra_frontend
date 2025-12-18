'use client';

import { useEffect, useState, useRef } from 'react';
import { getSocket, disconnectSocket } from '@/lib/socket';
import { Socket } from 'socket.io-client';
import AuthModal from './AuthModal';

interface ChatInterfaceProps {
  guestUser: any;
}

export default function ChatInterface({ guestUser: initialUser }: ChatInterfaceProps) {
  const [currentUser, setCurrentUser] = useState(() => {
    // Initialize from localStorage if available, otherwise use initialUser
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('token');
      const storedUser = localStorage.getItem('user');
      if (token && storedUser) {
        try {
          return JSON.parse(storedUser);
        } catch (e) {
          return initialUser;
        }
      }
    }
    return initialUser;
  });

  const [socket, setSocket] = useState<Socket | null>(null);
  const [connected, setConnected] = useState(false);
  const [matchedUser, setMatchedUser] = useState<any>(null);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [messageInput, setMessageInput] = useState('');
  const [isMatching, setIsMatching] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    
    // Initialize socket connection
    const sock = getSocket(token || undefined, currentUser.id);
    setSocket(sock);

    sock.on('connection:established', (data: any) => {
      console.log('✅ Connected to server', data);
      setConnected(true);
    });

    sock.on('match:found', (data: any) => {
      console.log('🎯 Match found:', data);
      setMatchedUser(data.matchedUser);
      setConversationId(data.conversationId);
      setIsMatching(false);
      setMessages([]); // Clear messages for new conversation
    });

    sock.on('match:ended', (data: any) => {
      console.log('⏹️ Match ended:', data);
      setMatchedUser(null);
      setConversationId(null);
      setMessages([]);
      setIsMatching(false);
    });

    sock.on('message:receive', (data: any) => {
      console.log('📨 Message received:', data);
      setMessages((prev) => [...prev, data]);
    });

    sock.on('error', (error: any) => {
      console.error('❌ Error:', error);
    });

    return () => {
      // Don't disconnect here to keep connection alive during re-renders
      // unless the identity actually changes
    };
  }, [currentUser.id]);

  // Handle identity changes (Logout/Login)
  const handleAuthSuccess = (user: any, token: string) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    setCurrentUser(user);
    disconnectSocket(); // Force new connection on next effect run
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setCurrentUser(initialUser);
    disconnectSocket(); // Force new connection on next effect run
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleStartMatching = () => {
    if (!socket || !connected) return;
    
    setIsMatching(true);
    socket.emit('match:join');
  };

  const handleStopMatching = () => {
    if (!socket) return;
    
    setIsMatching(false);
    socket.emit('match:leave');
  };

  const handleStopChat = () => {
    if (!socket || !conversationId) return;
    
    socket.emit('match:stop', { conversationId });
    // Local state will be cleared by the 'match:ended' event handler
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!socket || !conversationId || !messageInput.trim()) return;

    socket.emit('message:send', {
      conversationId,
      content: messageInput,
    });

    setMessageInput('');
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-4xl mx-auto h-screen flex flex-col">
        {/* Header */}
        <header className="bg-white shadow-sm p-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold text-gray-800">Chat Platform</h1>
              <p className="text-sm text-gray-500">
                {connected ? '🟢 Connected' : '🔴 Disconnected'}
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-sm text-gray-600">
                {currentUser.type === 'guest' ? 'Guest' : 'User'}: {currentUser.name || currentUser.username}
              </div>
              {currentUser.type === 'guest' ? (
                <button
                  onClick={() => setIsAuthModalOpen(true)}
                  className="text-sm bg-blue-50 text-blue-600 px-3 py-1 rounded-full font-medium hover:bg-blue-100 transition-colors"
                >
                  Register / Login
                </button>
              ) : (
                <button
                  onClick={handleLogout}
                  className="text-sm bg-gray-50 text-gray-600 px-3 py-1 rounded-full font-medium hover:bg-gray-100 transition-colors"
                >
                  Logout
                </button>
              )}
            </div>
          </div>
        </header>

        {/* Main Content */}
        <div className="flex-1 flex flex-col bg-white m-4 rounded-lg shadow-lg overflow-hidden">
          {!matchedUser ? (
            /* Matching Screen */
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <h2 className="text-2xl font-bold text-gray-800 mb-4">
                  {isMatching ? 'Finding someone to chat with...' : 'Ready to chat?'}
                </h2>
                <p className="text-gray-600 mb-6">
                  {isMatching
                    ? 'We\'re looking for someone available right now'
                    : 'Click the button below to start matching'}
                </p>
                {!isMatching ? (
                  <button
                    onClick={handleStartMatching}
                    disabled={!connected}
                    className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    Find Someone to Chat
                  </button>
                ) : (
                  <button
                    onClick={handleStopMatching}
                    className="bg-red-600 text-white px-8 py-3 rounded-lg hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition-colors"
                  >
                    Cancel Matching
                  </button>
                )}
              </div>
            </div>
          ) : (
            /* Chat Screen */
            <>
              {/* Chat Header */}
              <div className="bg-gray-50 p-4 border-b flex justify-between items-center">
                <div className="flex flex-col">
                  <h3 className="font-semibold text-gray-800">
                    Chatting with {matchedUser.name || `${matchedUser.type === 'guest' ? 'Guest' : 'User'} ${matchedUser.id.slice(0, 8)}`}
                  </h3>
                  <div className="flex items-center space-x-2 text-xs text-gray-500 mt-1">
                    {matchedUser.gender && (
                      <span className="bg-purple-100 text-purple-600 px-2 py-0.5 rounded-full capitalize">
                        {matchedUser.gender}
                      </span>
                    )}
                    {matchedUser.age && (
                      <span className="bg-gray-200 px-2 py-0.5 rounded-full">
                        {matchedUser.age} years old
                      </span>
                    )}
                    {matchedUser.interest && (
                      <span className="bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full capitalize">
                        interested in {matchedUser.interest}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={handleStopChat}
                    className="bg-red-50 text-red-600 px-4 py-2 rounded-lg hover:bg-red-100 transition-colors text-sm font-medium"
                  >
                    End Chat
                  </button>
                  <button
                    onClick={() => {
                      handleStopChat();
                      handleStartMatching();
                    }}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
                  >
                    Next Chat
                  </button>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.map((msg, idx) => (
                  <div
                    key={idx}
                    className={`flex ${
                      msg.sender.id === currentUser.id ? 'justify-end' : 'justify-start'
                    }`}
                  >
                    <div
                      className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                        msg.sender.id === currentUser.id
                          ? 'bg-blue-600 text-white'
                          : 'bg-gray-200 text-gray-800'
                      }`}
                    >
                      <p>{msg.content}</p>
                      <p
                        className={`text-xs mt-1 ${
                          msg.sender.id === currentUser.id
                            ? 'text-blue-100'
                            : 'text-gray-500'
                        }`}
                      >
                        {new Date(msg.createdAt).toLocaleTimeString()}
                      </p>
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>

              {/* Message Input */}
              <form onSubmit={handleSendMessage} className="p-4 border-t bg-gray-50">
                <div className="flex space-x-2">
                  <input
                    key={`chat-input-${conversationId}`}
                    type="text"
                    value={messageInput}
                    onChange={(e) => setMessageInput(e.target.value)}
                    placeholder="Type a message..."
                    autoComplete="off"
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 bg-white"
                  />
                  <button
                    type="submit"
                    disabled={!messageInput.trim()}
                    className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    Send
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      </div>

      <AuthModal 
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onAuthSuccess={handleAuthSuccess}
      />
    </div>
  );
}




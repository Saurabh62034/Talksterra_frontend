'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import GuestOnboarding from '@/components/GuestOnboarding';
import ChatInterface from '@/components/ChatInterface';

export default function Home() {
  const [guestUser, setGuestUser] = useState<any>(null);
  const router = useRouter();

  useEffect(() => {
    // Check for existing registered user session first
    const token = localStorage.getItem('token');
    const registeredUser = localStorage.getItem('user');
    
    if (token && registeredUser) {
      try {
        setGuestUser(JSON.parse(registeredUser));
        return; // Skip guest check if registered user found
      } catch (error) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      }
    }

    // Check for existing guest session in localStorage
    const stored = localStorage.getItem('guestUser');
    if (stored) {
      try {
        const user = JSON.parse(stored);
        setGuestUser(user);
      } catch (error) {
        localStorage.removeItem('guestUser');
      }
    }
  }, []);

  const handleGuestCreated = (user: any) => {
    setGuestUser(user);
    localStorage.setItem('guestUser', JSON.stringify(user));
  };

  const handleAuthSuccess = (user: any, token: string) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    setGuestUser(user); // Use this to trigger the ChatInterface
  };

  if (!guestUser) {
    return <GuestOnboarding onGuestCreated={handleGuestCreated} onAuthSuccess={handleAuthSuccess} />;
  }

  return <ChatInterface guestUser={guestUser} />;
}




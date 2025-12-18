'use client';

import { useState } from 'react';
import api from '@/lib/api';
import { v4 as uuidv4 } from 'uuid';
import AuthModal from './AuthModal';

interface GuestOnboardingProps {
  onGuestCreated: (user: any) => void;
  onAuthSuccess: (user: any, token: string) => void;
}

export default function GuestOnboarding({ onGuestCreated, onAuthSuccess }: GuestOnboardingProps) {
  const [formData, setFormData] = useState({
    name: '',
    gender: '',
    country: '',
    age: '',
    interest: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Generate guest ID on client
      const guestId = `guest_${uuidv4()}`;

      const response = await api.post('/guest/session', {
        id: guestId,
        ...formData,
      });

      onGuestCreated(response.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create guest session');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-500 to-purple-600">
      <div className="bg-white rounded-lg shadow-xl p-8 w-full max-w-md">
        <h1 className="text-3xl font-bold text-center mb-6 text-gray-800">
          Welcome to Chat Platform
        </h1>
        <p className="text-center text-gray-600 mb-8">
          Start chatting anonymously - no registration required
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
              Name
            </label>
            <input
              type="text"
              id="name"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Enter your name"
            />
          </div>

          <div>
            <label htmlFor="gender" className="block text-sm font-medium text-gray-700 mb-1">
              Gender
            </label>
            <select
              id="gender"
              required
              value={formData.gender}
              onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Select gender</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
              <option value="prefer-not-to-say">Prefer not to say</option>
            </select>
          </div>

          <div>
            <label htmlFor="country" className="block text-sm font-medium text-gray-700 mb-1">
              Country
            </label>
            <input
              type="text"
              id="country"
              required
              value={formData.country}
              onChange={(e) => setFormData({ ...formData, country: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Enter your country"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="age" className="block text-sm font-medium text-gray-700 mb-1">
                Age
              </label>
              <input
                type="number"
                id="age"
                required
                min="13"
                max="100"
                value={formData.age}
                onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Age"
              />
            </div>

            <div>
              <label htmlFor="interest" className="block text-sm font-medium text-gray-700 mb-1">
                Interest
              </label>
              <select
                id="interest"
                required
                value={formData.interest}
                onChange={(e) => setFormData({ ...formData, interest: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Select</option>
                <option value="chatting">Just Chatting</option>
                <option value="gaming">Gaming</option>
                <option value="music">Music</option>
                <option value="movies">Movies</option>
                <option value="coding">Coding</option>
                <option value="sports">Sports</option>
              </select>
            </div>
          </div>

          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? 'Creating session...' : 'Start Chatting'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-500">
          Your data is stored locally and temporarily. No account required.
        </p>

        <div className="mt-8 pt-6 border-t border-gray-100">
          <p className="text-center text-gray-600 mb-4 text-sm">
            Already have an account? or want to save your progress?
          </p>
          <div className="flex space-x-3">
            <button
              onClick={() => setIsAuthModalOpen(true)}
              className="flex-1 bg-white border border-blue-600 text-blue-600 py-2 px-4 rounded-md hover:bg-blue-50 transition-colors font-medium text-sm"
            >
              Login / Register
            </button>
          </div>
        </div>
      </div>

      <AuthModal 
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onAuthSuccess={onAuthSuccess}
      />
    </div>
  );
}




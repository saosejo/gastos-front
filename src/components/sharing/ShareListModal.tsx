import React, { useState } from 'react';
import { X, Mail, Users, Link } from 'lucide-react';

interface ShareListModalProps {
  isOpen: boolean;
  onClose: () => void;
  onShare: (email: string) => void;
  listName: string;
}

export function ShareListModal({ isOpen, onClose, onShare, listName }: ShareListModalProps) {
  const [email, setEmail] = useState('');

  

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onShare(email);
    setEmail('');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="">
      <div className="bg-white rounded-lg w-full">
        <div className="flex justify-between items-center p-4 sm:p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="bg-blue-100 p-2 rounded-full">
              <Users className="w-5 h-5 text-blue-600" />
            </div>
            <h2 className="text-lg sm:text-xl font-semibold">Share List</h2>
          </div>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700 p-1">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 sm:p-6">
          <div className="mb-4 sm:mb-6">
            <h3 className="text-sm font-medium text-gray-900 mb-1">List Details</h3>
            <p className="text-sm text-gray-500">"{listName}"</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Share with Email
              </label>
              <div className="relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="user@example.com"
                  className="block w-full pl-10 pr-3 py-2.5 sm:py-2 text-sm border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                  required
                />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row justify-end gap-3 sm:space-x-3">
              <button
                type="button"
                onClick={onClose}
                className="w-full sm:w-auto px-4 py-2.5 sm:py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="w-full sm:w-auto px-4 py-2.5 sm:py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
              >
                Share List
              </button>
            </div>
          </form>

          <div className="mt-4 sm:mt-6 pt-4 sm:pt-6 border-t border-gray-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Link className="w-4 h-4 text-gray-400" />
                <span className="text-sm text-gray-500">Only shared users can access this list</span>
              </div>
            </div>
            
          </div>
        </div>
      </div>
    </div>
  );
}
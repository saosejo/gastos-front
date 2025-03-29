import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';


interface NavbarProps {
  onLogout: () => void;
}

export function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  return (
    <nav className="bg-white shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex">
            <div className="flex-shrink-0 flex items-center">
              <h1 className="text-xl font-bold text-gray-900">ExpenseTracker</h1>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
'use client';

import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';

interface TopbarProps {
  onSidebarToggle?: () => void;
}

export default function Topbar({ onSidebarToggle }: TopbarProps) {
  const router = useRouter();
  const [username, setUsername] = useState<string>('');

  useEffect(() => {
    const storedUsername = localStorage.getItem('username');
    if (storedUsername) {
      setUsername(storedUsername);
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    router.push('/');
  };

  return (
    <div className="bg-gray-100 shadow-lg">
      <div className="px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-4">
          {/* Sidebar toggle button */}
          <button
            onClick={onSidebarToggle}
            className="block lg:hidden text-gray-700 hover:bg-gray-200 p-2 rounded-lg transition-colors text-xl font-bold"
          >
            ☰
          </button>
          <h1 className="text-2xl font-bold"><span className='text-red-400'>Real</span>-<span className='text-red-400'>time</span> Leads<span className='text-red-400'></span> </h1>
        </div>
        <div className="flex items-center gap-6">
          <span className="text-sm font-medium">Welcome, {username}</span>
          <button
            onClick={handleLogout}
            className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg transition-colors text-white font-medium"
          >
            Logout
          </button>
        </div>
      </div>
    </div>
  );
}

'use client';

import { ReactNode, useState } from 'react';
import Topbar from './Topbar';
import Sidebar from './Sidebar';

interface DashboardLayoutProps {
  children: ReactNode;
  sidebarItems: Array<{ label: string; href: string; icon: string,accessLevel:string }>;
}

export default function DashboardLayout({ children, sidebarItems }: DashboardLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleSidebarToggle = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const handleSidebarClose = () => {
    setSidebarOpen(false);
  };

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      <Topbar onSidebarToggle={handleSidebarToggle} />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar items={sidebarItems} isOpen={sidebarOpen} onClose={handleSidebarClose} />
        <main className="flex-1 overflow-y-auto ml-0">
          <div className="p-6">{children}</div>
        </main>
      </div>
    </div>
  );
}

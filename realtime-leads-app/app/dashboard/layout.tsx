'use client';

import { ReactNode } from 'react';
import DashboardLayout from '@/components/DashboardLayout';

const dashboardSidebarItems = [
  { label: 'Dashboard', href: '/dashboard', icon: '📊' },
//   { label: 'Reports', href: '/dashboard/reports', icon: '📈' },
  { label: 'Manage Users', href: '/dashboard/users', icon: '👥' },
];

export default function DashboardLayoutWrapper({ children }: { children: ReactNode }) {
  return <DashboardLayout sidebarItems={dashboardSidebarItems}>{children}</DashboardLayout>;
}

'use client';

import { ReactNode } from 'react';
import DashboardLayout from '@/components/DashboardLayout';

const dashboardSidebarItems = [
  { label: 'Dashboard', href: '/dashboard', icon: '📊',accessLevel:"user" },
  { label: 'Manage Users', href: '/dashboard/users', icon: '👥',accessLevel:"admin" },
];

export default function DashboardLayoutWrapper({ children }: { children: ReactNode }) {
  return <DashboardLayout sidebarItems={dashboardSidebarItems}>{children}</DashboardLayout>;
}

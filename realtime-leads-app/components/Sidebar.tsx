'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

interface SidebarItem {
  label: string;
  href: string;
  icon: string;
  accessLevel: string;
}

interface SidebarProps {
  items: SidebarItem[];
  isOpen: boolean;
  onClose: () => void;
}
async function checkAceess(accessLevel: string): Promise<boolean> {
  try {
    const res = await fetch(`/api/check-access?role=${accessLevel}`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    });
    const data = await res.json();
    return data.access;
  } catch (err) {
    console.error(err);
    return false;
  }
}
export default function Sidebar({ items, isOpen, onClose }: SidebarProps) {
  const pathname = usePathname();
const [allowedItems, setAllowedItems] = useState<typeof items>([]);

useEffect(() => {
  async function filterItems() {
    const filtered = [];
    for (const item of items) {
      if (await checkAceess(item.accessLevel)) filtered.push(item);
    }
    setAllowedItems(filtered);
  }
  filterItems();
}, [items]);


  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          onClick={onClose}
          className="lg:hidden fixed inset-0  bg-opacity-50 z-20 top-16"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0 fixed lg:static top-16 left-0 h-[calc(100vh-4rem)] w-64 bg-gray-100 text-black  shadow-lg transition-transform duration-300 z-30 overflow-y-auto`}
      >
        <nav className="p-4 space-y-2">

          {allowedItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'text-dark hover:bg-gray-800 hover:text-white'
                }`}
              >
                <span className="text-xl">{item.icon}</span>
                <span className="font-medium">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </aside>
    </>
  );
}

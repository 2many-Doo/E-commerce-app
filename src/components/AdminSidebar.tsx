'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Box, FolderKanban, Tags } from 'lucide-react';
import type { User } from '@/lib/api';

type AdminSidebarProps = {
  isOpen: boolean;
  onClose: () => void;
  user: User | null;
  onLogout: () => Promise<void>;
};

const navigationItems = [
  { href: '/products', label: 'Бүтээгдэхүүн удирдах', icon: Box },
  { href: '/categories', label: 'Ангилал удирдах', icon: FolderKanban },
  { href: '/tags', label: 'Таг удирдах', icon: Tags },
];

export function AdminSidebar({ isOpen, onClose, user, onLogout }: AdminSidebarProps) {
  const pathname = usePathname();

  const handleLogout = async () => {
    try {
      onClose();
      await onLogout();
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const renderNavLinks = (isMobile: boolean) => (
    <nav className={`${isMobile ? 'flex-1 overflow-y-auto p-4' : 'flex-1 px-4 py-6'}`}>
      <ul className="space-y-2">
        {navigationItems.map((item) => {
          const isActive = pathname === item.href || (pathname === '/' && item.href === '/products');
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                onClick={isMobile ? onClose : undefined}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all touch-manipulation min-h-[48px] ${
                  isActive
                    ? 'bg-[#404040] text-white font-medium'
                    : 'text-gray-700 hover:bg-gray-100 active:bg-gray-200'
                }`}
              >
                <span aria-hidden>
                  <item.icon className="h-4 w-4" />
                </span>
                <span className="text-sm sm:text-base truncate">{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );

  const renderFooter = (isMobile: boolean) => (
    <div className={`${isMobile ? 'p-4 border-t border-gray-200' : 'px-4 py-6 border-t border-gray-200'}`}>
      {user && (
        <div className="text-xs text-gray-500 mb-3">
          <div className="font-medium text-gray-900 truncate">{user.name}</div>
          <div className="truncate">{user.email}</div>
        </div>
      )}
      <button
        onClick={handleLogout}
        className="w-full px-4 py-2.5 text-sm font-medium text-white bg-[#404040] hover:bg-black active:bg-black rounded-lg focus:outline-none transition-all touch-manipulation"
      >
        Гарах
      </button>
    </div>
  );

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/30 backdrop-blur-[1px] z-40"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Mobile Sidebar */}
      <aside
        className={`lg:hidden fixed top-0 left-0 h-full w-72 max-w-full bg-white shadow-xl transform transition-transform duration-300 ease-in-out z-50 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        aria-label="Админ цэс"
      >
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-between p-4 border-b border-gray-200">
            <div>
              <p className="text-lg font-bold text-gray-900">Удирдлагын цэс</p>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 focus:outline-none transition-colors p-1"
              aria-label="Цэс хаах"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          {renderNavLinks(true)}
          {renderFooter(true)}
        </div>
      </aside>

      {/* Desktop Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:z-30 lg:flex lg:w-64 lg:flex-col lg:border-r lg:border-gray-200 lg:bg-white lg:shadow-sm">
        <div className="flex flex-col h-full">
          <div className="px-6 py-6 border-b border-gray-200">
            <p className="text-lg font-bold text-gray-900">Удирдлагын цэс</p>
          </div>
          {renderNavLinks(false)}
          {renderFooter(false)}
        </div>
      </aside>
    </>
  );
}



'use client';

import { useState, type ReactNode } from 'react';
import Link from 'next/link';
import { AdminSidebar } from './AdminSidebar';
import { useAuth } from '@/contexts/AuthContext';

type AdminLayoutProps = {
  title: string;
  description?: string;
  headerActions?: ReactNode;
  children: ReactNode;
};

export function AdminLayout({ title, description, headerActions, children }: AdminLayoutProps) {
  const { user, logout } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminSidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        user={user}
        onLogout={logout}
      />

      <div className="lg:pl-64 flex flex-col min-h-screen">
        <header className="sticky top-0 z-20 bg-white border-b border-gray-200 shadow-sm">
          <div className="flex items-center justify-between h-14 sm:h-16 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setIsSidebarOpen(true)}
                className="lg:hidden text-gray-600 hover:text-gray-900 focus:outline-none transition-colors p-2 -ml-1"
                aria-label="Цэс нээх"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
              <div>
                <Link href="/" className="text-lg sm:text-xl font-bold text-gray-900 hover:text-gray-700 transition-colors">
                  E-Commerce
                </Link>
                <p className="text-xs text-gray-500">Админ удирдлага</p>
              </div>
            </div>
            {user && (
              <div className="hidden sm:flex flex-col items-end">
                <span className="text-sm font-medium text-gray-900">{user.name}</span>
                <span className="text-xs text-gray-500">{user.email}</span>
              </div>
            )}
          </div>
        </header>

        <main className="flex-1">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">{title}</h1>
                {description && (
                  <p className="mt-1 text-sm sm:text-base text-gray-600">{description}</p>
                )}
              </div>
              {headerActions && <div className="w-full sm:w-auto">{headerActions}</div>}
            </div>
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}



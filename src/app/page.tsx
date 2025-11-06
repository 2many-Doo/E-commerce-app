'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { usePathname, useRouter } from 'next/navigation';

export default function Home() {
  const { user, isAuthenticated, logout, loading } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (!loading && isAuthenticated) {
      router.replace('/products');
    }
  }, [isAuthenticated, loading, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent"></div>
          <p className="mt-4 text-gray-600">Уншиж байна...</p>
        </div>
      </div>
    );
  }

  if (isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-[#404040] border-r-transparent"></div>
          <p className="mt-4 text-gray-600">Бүтээгдэхүүний хуудсанд шилжиж байна...</p>
        </div>
      </div>
    );
  }

  const menuItems = [
    { href: '/products', label: 'Бүтээгдэхүүн удирдах', icon: '📦' },
    { href: '/categories', label: 'Ангилал удирдах', icon: '📁' },
    { href: '/tags', label: 'Таг удирдах', icon: '🏷️' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-14 sm:h-16">
            <div className="flex items-center gap-3">
              {isAuthenticated && (
                <button
                  onClick={() => setSidebarOpen(true)}
                  className="sm:hidden text-gray-600 hover:text-gray-900 focus:outline-none transition-colors p-2 -ml-2"
                  aria-label="Меню нээх"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                  </svg>
                </button>
              )}
              <h1 className="text-lg sm:text-xl font-bold text-gray-900">E-Commerce</h1>
            </div>
            <div className="flex items-center gap-2 sm:gap-4">
              {isAuthenticated && user ? (
                <>
                  <div className="hidden sm:block text-sm text-gray-600">
                    <span className="font-medium text-gray-900">{user.name}</span>
                    <span className="mx-2">•</span>
                    <span className="text-gray-500">{user.email}</span>
                  </div>
                  <div className="block sm:hidden text-sm text-gray-600 truncate max-w-[120px]">
                    <span className="font-medium text-gray-900">{user.name}</span>
                  </div>
                  <button
                    onClick={() => logout()}
                    className="px-3 sm:px-4 py-2 text-xs sm:text-sm font-medium text-white bg-[#404040] hover:bg-black active:bg-black rounded-lg focus:outline-none transition-all touch-manipulation min-h-[40px] sm:min-h-[44px]"
                  >
                    <span className="hidden sm:inline">Гарах</span>
                    <span className="sm:hidden">Гар</span>
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/signin"
                    className="px-3 sm:px-4 py-2 text-xs sm:text-sm font-medium text-gray-700 hover:text-gray-900 active:text-gray-900 focus:outline-none transition-all rounded-lg touch-manipulation min-h-[40px] sm:min-h-[44px] flex items-center"
                  >
                    Нэвтрэх
                  </Link>
                  <Link
                    href="/signup"
                    className="px-3 sm:px-4 py-2 text-xs sm:text-sm font-medium text-white bg-[#404040] hover:bg-black active:bg-black focus:outline-none rounded-lg transition-all touch-manipulation min-h-[40px] sm:min-h-[44px] flex items-center"
                  >
                    Бүртгүүлэх
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Sidebar */}
      {isAuthenticated && (
        <>
          {/* Overlay */}
          {sidebarOpen && (
            <div
              className="fixed inset-0 bg-black bg-opacity-50 z-40 sm:hidden"
              onClick={() => setSidebarOpen(false)}
            />
          )}

          {/* Sidebar */}
          <div
            className={`fixed top-0 left-0 h-full w-64 bg-white shadow-lg transform transition-transform duration-300 ease-in-out z-50 sm:hidden ${
              sidebarOpen ? 'translate-x-0' : '-translate-x-full'
            }`}
          >
            <div className="flex flex-col h-full">
              {/* Sidebar Header */}
              <div className="flex items-center justify-between p-4 border-b border-gray-200">
                <h2 className="text-lg font-bold text-gray-900">Меню</h2>
                <button
                  onClick={() => setSidebarOpen(false)}
                  className="text-gray-400 hover:text-gray-600 focus:outline-none transition-colors p-1"
                  aria-label="Меню хаах"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* Sidebar Menu Items */}
              <nav className="flex-1 overflow-y-auto p-4">
                <ul className="space-y-2">
                  {menuItems.map((item, index) => {
                    // Default-аар эхний item (Бүтээгдэхүүн) нүүр хуудас дээр active
                    const isActive = pathname === item.href || (pathname === '/' && index === 0);
                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          onClick={() => setSidebarOpen(false)}
                          className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all touch-manipulation min-h-[48px] ${
                            isActive
                              ? 'bg-[#404040] text-white font-medium'
                              : 'text-gray-700 hover:bg-gray-100 active:bg-gray-200'
                          }`}
                        >
                          <span className="text-xl">{item.icon}</span>
                          <span className="text-sm sm:text-base">{item.label}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </nav>

              {/* Sidebar Footer */}
              <div className="p-4 border-t border-gray-200">
                <div className="text-xs text-gray-500 mb-2">
                  <div className="font-medium text-gray-900">{user?.name}</div>
                  <div className="truncate">{user?.email}</div>
                </div>
                <button
                  onClick={() => {
                    setSidebarOpen(false);
                    logout();
                  }}
                  className="w-full px-4 py-2.5 text-sm font-medium text-white bg-red-600 hover:bg-red-700 active:bg-red-800 rounded-lg focus:outline-none transition-all touch-manipulation min-h-[44px]"
                >
                  Гарах
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="text-center">
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-3 sm:mb-4">
            {isAuthenticated ? 'Тавтай морилно уу!' : 'Тавтай морилно уу'}
          </h1>
          <p className="text-base sm:text-lg text-gray-600 mb-6 sm:mb-8 px-2">
            {isAuthenticated
              ? `Сайн байна уу, ${user?.name}! Танд манай дэлгүүрээс сонголт хийхэд туслах болно.`
              : 'Эхлэхийн тулд нэвтэрнэ үү эсвэл шинэ бүртгэл үүсгэнэ үү.'}
          </p>

          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center items-stretch sm:items-center max-w-xs sm:max-w-none mx-auto sm:mx-0">
            <Link
              href="/signin"
              className="px-6 py-3.5 sm:py-3 text-base sm:text-lg font-medium text-white bg-[#404040] hover:bg-black active:bg-black focus:outline-none rounded-lg transition-all touch-manipulation min-h-[48px] flex items-center justify-center"
            >
              Нэвтрэх
            </Link>
            <Link
              href="/signup"
              className="px-6 py-3.5 sm:py-3 text-base sm:text-lg font-medium text-white bg-[#404040] hover:bg-black active:bg-black focus:outline-none rounded-lg transition-all touch-manipulation min-h-[48px] flex items-center justify-center"
            >
              Бүртгүүлэх
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}

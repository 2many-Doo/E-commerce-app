'use client';

import { useEffect, useState } from 'react';

interface ToastProps {
  message: string;
  type?: 'error' | 'success' | 'info';
  onClose: () => void;
  duration?: number;
}

export function Toast({ message, type = 'error', onClose, duration = 5000 }: ToastProps) {
  const [isVisible, setIsVisible] = useState(true);
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      handleClose();
    }, duration);

    return () => clearTimeout(timer);
  }, [duration]);

  const handleClose = () => {
    setIsExiting(true);
    setTimeout(() => {
      setIsVisible(false);
      onClose();
    }, 300);
  };

  if (!isVisible) return null;

  const typeStyles = {
    error: {
      bg: 'bg-red-50',
      accent: 'text-red-700',
      text: 'text-gray-800',
      iconCircle: 'bg-white border-2 border-red-600',
      iconColor: 'text-red-600',
      decorative: 'text-red-600/20',
      title: 'Алдаа гарлаа!',
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
    success: {
      bg: 'bg-emerald-50',
      accent: 'text-emerald-700',
      text: 'text-gray-800',
      iconCircle: 'bg-white border-2 border-emerald-600',
      iconColor: 'text-emerald-600',
      decorative: 'text-emerald-600/20',
      title: 'Амжилттай!',
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
        </svg>
      ),
    },
    info: {
      bg: 'bg-blue-50',
      accent: 'text-blue-700',
      text: 'text-gray-800',
      iconCircle: 'bg-white border-2 border-blue-600',
      iconColor: 'text-blue-600',
      decorative: 'text-blue-600/20',
      title: 'Мэдээлэл',
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
  };

  const styles = typeStyles[type];

  return (
    <div
      className={`fixed top-4 left-1/2 -translate-x-1/2 z-50 w-full max-w-md px-4 sm:px-6 ${
        isExiting ? 'animate-fadeOut' : 'animate-slideDown'
      }`}
    >
      <div
        className={`${styles.bg} ${styles.text} relative px-5 py-4 rounded-2xl shadow-lg overflow-hidden`}
      >
        {/* Decorative blobs */}
        <div className="absolute inset-0 pointer-events-none">
          <div className={`absolute -bottom-4 -right-4 w-16 h-16 ${styles.decorative} rounded-full blur-sm`}></div>
          <div className={`absolute -bottom-2 -right-2 w-12 h-12 ${styles.decorative} rounded-full blur-sm`}></div>
          <div className={`absolute top-0 right-8 w-8 h-8 ${styles.decorative} rounded-full blur-sm`}></div>
          <div className={`absolute bottom-0 left-0 w-6 h-6 ${styles.decorative} rounded-full blur-sm`}></div>
          <div className={`absolute bottom-1 left-1 w-2 h-2 ${styles.decorative} rounded-full`}></div>
        </div>

        <div className="relative flex items-start gap-3">
          <div className={`${styles.iconCircle} ${styles.iconColor} rounded-full p-1.5 flex-shrink-0 -mt-0.5`}>
            {styles.icon}
          </div>
          <div className="flex-1 pt-0.5">
            <p className={`font-bold ${styles.text} text-sm sm:text-base mb-1`}>
              {styles.title}
            </p>
            <p className={`${styles.text} text-xs sm:text-sm leading-relaxed`}>{message}</p>
          </div>
          <button
            onClick={handleClose}
            className={`flex-shrink-0 ${styles.accent} opacity-50 hover:opacity-100 active:opacity-100 transition-opacity p-1 -mr-1 -mt-1 touch-manipulation`}
            aria-label="Хаах"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}


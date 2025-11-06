'use client';

import { useState, useEffect } from 'react';
import { apiClient, ProductTag } from '@/lib/api';

interface TagModalProps {
  tag: ProductTag | null;
  onClose: () => void;
  onSuccess: () => void;
}

export default function TagModal({ tag, onClose, onSuccess }: TagModalProps) {
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (tag) {
      setName(tag.name || '');
    } else {
      setName('');
    }
  }, [tag]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) {
      setError('Тегийн нэр оруулах шаардлагатай');
      return;
    }

    setLoading(true);

    try {
      if (tag) {
        await apiClient.updateProductTag(tag.id, name.trim());
      } else {
        await apiClient.createProductTag(name.trim());
      }

      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Алдаа гарлаа');
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-[1px] flex items-center justify-center z-50 px-4 py-6 overflow-y-auto">
      <div className="bg-white rounded-lg shadow-lg p-4 sm:p-5 md:p-6 max-w-md w-full my-auto max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4 sm:mb-5 md:mb-6">
          <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900">
            {tag ? 'Тег засах' : 'Шинэ тег'}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 active:text-gray-900 focus:outline-none transition-colors p-1 -mr-1"
            aria-label="Хаах"
          >
            <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-3 sm:px-4 py-2.5 sm:py-3 rounded-lg text-xs sm:text-sm">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="name" className="block text-xs sm:text-sm font-medium text-gray-700 mb-1.5 sm:mb-2">
              Тегийн нэр
            </label>
            <input
              id="name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 sm:px-4 py-2 sm:py-2.5 md:py-3 text-sm sm:text-base text-gray-900 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#404040] focus:border-transparent transition-all touch-manipulation placeholder:text-gray-400"
              placeholder="Тегийн нэр"
              disabled={loading}
            />
          </div>

          <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="w-full sm:flex-1 px-4 py-2.5 sm:py-3 text-sm sm:text-base font-medium text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 active:bg-gray-100 rounded-lg focus:outline-none transition-all touch-manipulation min-h-[44px]"
              disabled={loading}
            >
              Цуцлах
            </button>
            <button
              type="submit"
              disabled={loading}
              className="w-full sm:flex-1 px-4 py-2.5 sm:py-3 text-sm sm:text-base font-medium text-white bg-[#404040] hover:bg-black active:bg-black rounded-lg focus:outline-none transition-all touch-manipulation disabled:opacity-50 disabled:cursor-not-allowed min-h-[44px]"
            >
              {loading
                ? 'Хадгалж байна...'
                : tag
                  ? 'Хадгалах'
                  : 'Үүсгэх'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}


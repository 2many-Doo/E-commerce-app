'use client';

import { useEffect, useState } from 'react';
import { Pencil, Trash2, Undo2 } from 'lucide-react';
import { apiClient, ProductTag } from '@/lib/api';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { Toast } from '@/components/Toast';
import TagModal from '@/components/TagModal';
import { AdminLayout } from '@/components/AdminLayout';

export default function TagsPage() {
  const [tags, setTags] = useState<ProductTag[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTag, setEditingTag] = useState<ProductTag | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const fetchTags = async () => {
    try {
      setLoading(true);
      const data = await apiClient.getProductTags();
      let tagsArray: ProductTag[] = [];

      if (Array.isArray(data)) {
        tagsArray = data;
      } else if (data && typeof data === 'object' && 'data' in data && Array.isArray((data as any).data)) {
        tagsArray = (data as any).data;
      } else if (data && typeof data === 'object' && !Array.isArray(data)) {
        tagsArray = [data as ProductTag];
      }

      setTags(tagsArray);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Тагийн жагсаалт авахад алдаа гарлаа');
      setTags([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTags();
  }, []);

  const handleCreate = () => {
    setEditingTag(null);
    setIsModalOpen(true);
  };

  const handleEdit = (tag: ProductTag) => {
    setEditingTag(tag);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    try {
      await apiClient.deleteProductTag(id);
      setSuccess('Таг амжилттай устгалаа');
      fetchTags();
      setDeletingId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Устгахад алдаа гарлаа');
      setDeletingId(null);
    }
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setEditingTag(null);
  };

  const handleModalSuccess = () => {
    setSuccess(editingTag ? 'Таг амжилттай шинэчлэгдлээ' : 'Таг амжилттай үүсгэлээ');
    fetchTags();
    handleModalClose();
  };

  if (loading) {
    return (
      <ProtectedRoute>
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <div className="text-center">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-[#404040] border-r-transparent"></div>
            <p className="mt-4 text-gray-600">Уншиж байна...</p>
          </div>
        </div>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute>
      <AdminLayout
        title="Бүтээгдэхүүний Таг"
        description="Тагийн жагсаалт"
        headerActions={
          <button
            onClick={handleCreate}
            className="w-full sm:w-auto px-4 py-2.5 sm:py-3 text-sm sm:text-base font-medium text-white bg-[#404040] hover:bg-black active:bg-black rounded-lg focus:outline-none transition-all touch-manipulation"
          >
            + Шинэ Таг
          </button>
        }
      >
        {tags.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6 sm:p-8 md:p-12 text-center">
            <p className="text-gray-600 text-xs sm:text-sm md:text-base">Таг байхгүй байна</p>
            <button
              onClick={handleCreate}
              className="mt-4 px-4 py-2.5 text-sm font-medium text-white bg-[#404040] hover:bg-black active:bg-black rounded-lg focus:outline-none transition-all touch-manipulation"
            >
              Таг нэмэх
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4 md:gap-6">
            {Array.isArray(tags) && tags.map((tag) => (
              <div
                key={tag.id}
                className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow"
              >
                <div className="p-3 sm:p-4 md:p-5 flex items-center gap-3">
                  <h3 className="flex-1 text-sm sm:text-base md:text-lg font-semibold text-gray-900 truncate md:whitespace-normal md:overflow-visible md:[text-overflow:clip]">
                    {tag.name}
                  </h3>
                  <div className="flex items-center gap-2 ml-auto">
                     <button
                       onClick={() => handleEdit(tag)}
                       className="px-3 py-2 text-xs sm:text-sm font-medium text-gray-700 rounded-full hover:bg-gray-100 transition-colors focus:outline-none flex items-center gap-2"
                       aria-label="Засах"
                     >
                       <Pencil aria-hidden className="h-4 w-4" />
                     </button>
                     <button
                       onClick={() => setDeletingId(tag.id)}
                       className="px-3 py-2 text-xs sm:text-sm font-medium text-red-600 rounded-full hover:bg-red-50 transition-colors focus:outline-none flex items-center gap-2"
                       aria-label="Устгах"
                     >
                       <Trash2 aria-hidden className="h-4 w-4" />
                     </button>
                   </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </AdminLayout>

      {isModalOpen && (
        <TagModal
          tag={editingTag}
          onClose={handleModalClose}
          onSuccess={handleModalSuccess}
        />
      )}

      {deletingId && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-[1px] flex items-center justify-center z-50 px-4 py-6 overflow-y-auto">
          <div className="bg-white rounded-lg shadow-lg p-4 sm:p-5 md:p-6 max-w-sm w-full my-auto">
            <h3 className="text-base sm:text-lg md:text-xl font-bold text-gray-900 mb-2">Устгах уу?</h3>
            <p className="text-xs sm:text-sm md:text-base text-gray-600 mb-4">
              Та энэ Тагийг устгахдаа итгэлтэй байна уу? Энэ үйлдлийг буцааж болохгүй.
            </p>
            <div className="flex w-full flex-row gap-3 ml-auto">
              <button
                onClick={() => setDeletingId(null)}
                className="flex-1 px-4 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 active:bg-gray-100 rounded-lg focus:outline-none transition-all touch-manipulation flex items-center justify-center gap-2"
              >
                <Undo2 aria-hidden className="h-4 w-4" />
                <span className="hidden sm:inline">Цуцлах</span>
              </button>
              <button
                onClick={() => handleDelete(deletingId)}
                className="flex-1 px-4 py-2.5 text-sm font-medium text-white bg-red-600 hover:bg-red-700 active:bg-red-800 rounded-lg focus:outline-none transition-all touch-manipulation flex items-center justify-center gap-2"
              >
                <Trash2 aria-hidden className="h-4 w-4" />
                <span className="hidden sm:inline">Устгах</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {error && (
        <Toast message={error} type="error" onClose={() => setError('')} duration={5000} />
      )}
      {success && (
        <Toast message={success} type="success" onClose={() => setSuccess('')} duration={3000} />
      )}
    </ProtectedRoute>
  );
}


'use client';

import { useEffect, useState } from 'react';
import { Eye, Pencil, Trash2, Undo2 } from 'lucide-react';
import { apiClient, Product } from '@/lib/api';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { Toast } from '@/components/Toast';
import ProductModal from '@/components/ProductModal';
import { AdminLayout } from '@/components/AdminLayout';
import { ProductDetailModal } from '@/components/ProductDetailModal';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'https://job.sutainbuyant.com';

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [viewingProductId, setViewingProductId] = useState<number | null>(null);
  const viewingProduct = viewingProductId
    ? products.find((item) => item.id === viewingProductId) || null
    : null;

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const data = await apiClient.getProducts();
      let productsArray: Product[] = [];

      if (Array.isArray(data)) {
        productsArray = data;
      } else if (data && typeof data === 'object' && 'data' in data && Array.isArray((data as any).data)) {
        productsArray = (data as any).data;
      } else if (data && typeof data === 'object' && !Array.isArray(data)) {
        productsArray = [data as Product];
      }

      setProducts(productsArray);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Бүтээгдэхүүний жагсаалт авахад алдаа гарлаа');
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleCreate = () => {
    setEditingProduct(null);
    setIsModalOpen(true);
  };

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    try {
      await apiClient.deleteProduct(id);
      setSuccess('Бүтээгдэхүүн амжилттай устгалаа');
      fetchProducts();
      setDeletingId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Устгахад алдаа гарлаа');
      setDeletingId(null);
    }
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setEditingProduct(null);
  };

  const handleModalSuccess = () => {
    setSuccess(editingProduct ? 'Бүтээгдэхүүн амжилттай шинэчлэгдлээ' : 'Бүтээгдэхүүн амжилттай үүсгэлээ');
    fetchProducts();
    handleModalClose();
  };

  const getPhotoUrl = (photo: string | object | undefined): string => {
    if (!photo) return '';

    if (typeof photo === 'string') {
      return photo.startsWith('http')
        ? photo
        : photo.startsWith('/')
        ? `${API_BASE_URL}${photo}`
        : `${API_BASE_URL}/storage/${photo}`;
    }

    if (typeof photo === 'object' && photo !== null) {
      const photoObj = photo as any;
      const photoValue = photoObj.url || photoObj.path || photoObj.name || photoObj.filename || '';

      if (photoValue && !photoValue.startsWith('http')) {
        return photoValue.startsWith('/')
          ? `${API_BASE_URL}${photoValue}`
          : `${API_BASE_URL}/storage/${photoValue}`;
      }

      return photoValue;
    }

    return '';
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
        title="Бүтээгдэхүүн"
        description="Бүтээгдэхүүний жагсаалт"
        headerActions={
          <button
            onClick={handleCreate}
            className="w-full sm:w-auto px-4 py-2.5 sm:py-3 text-sm sm:text-base font-medium text-white bg-[#404040] hover:bg-black active:bg-black rounded-lg focus:outline-none transition-all touch-manipulation"
          >
            + Шинэ бүтээгдэхүүн
          </button>
        }
      >
        {products.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-8 sm:p-12 text-center">
            <p className="text-gray-600 text-sm sm:text-base">Бүтээгдэхүүн байхгүй байна</p>
            <button
              onClick={handleCreate}
              className="mt-4 px-4 py-2.5 text-sm font-medium text-white bg-[#404040] hover:bg-black active:bg-black rounded-lg focus:outline-none transition-all touch-manipulation"
            >
              Бүтээгдэхүүн нэмэх
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
            {Array.isArray(products) && products.map((product) => {
              const photoUrl = getPhotoUrl(product.photo);

              return (
                <div
                  key={product.id}
                  className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow"
                >
                  {photoUrl ? (
                    <div className="aspect-video bg-gray-100 relative overflow-hidden">
                      <img
                        src={photoUrl}
                        alt={product.name}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          if (!target.src.includes('placeholder')) {
                            target.src = `https://via.placeholder.com/400x300?text=${encodeURIComponent(product.name)}`;
                          }
                        }}
                      />
                    </div>
                  ) : (
                    <div className="aspect-video bg-gray-100 flex items-center justify-center">
                      <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                    </div>
                  )}
                  <div className="p-4 sm:p-5">
                    <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-1 truncate md:whitespace-normal md:overflow-visible md:[text-overflow:clip]">
                      {product.name}
                    </h3>
                    {product.description && (
                      <p className="text-xs sm:text-sm text-gray-600 mb-2 line-clamp-2">{product.description}</p>
                    )}
                    {product.price !== undefined && product.price !== null && (
                      <p className="text-sm sm:text-base font-bold text-gray-900 mb-3">
                        {Math.round(product.price).toLocaleString()} ₮
                      </p>
                    )}
                    <div className="flex gap-2 w-full justify-end ">
                      <button
                        onClick={() => setViewingProductId(product.id)}
                        className="px-3 py-2 text-xs sm:text-sm text-gray-700 rounded-full hover:bg-gray-100 transition-colors focus:outline-none flex items-center gap-2"
                        aria-label="Дэлгэрэнгүй"
                      >
                        <Eye aria-hidden className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleEdit(product)}
                        className="px-3 py-2 text-xs sm:text-sm text-gray-700 rounded-full hover:bg-gray-100 transition-colors focus:outline-none flex items-center gap-2"
                        aria-label="Засах"
                      >
                        <Pencil aria-hidden className="h-4 w-4" />

                      </button>
                      <button
                        onClick={() => setDeletingId(product.id)}
                        className="px-3 py-2 text-xs sm:text-sm text-red-600 rounded-full hover:bg-red-50 transition-colors focus:outline-none flex items-center gap-2"
                        aria-label="Устгах"
                      >
                        <Trash2 aria-hidden className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </AdminLayout>

      {isModalOpen && (
        <ProductModal
          product={editingProduct}
          onClose={handleModalClose}
          onSuccess={handleModalSuccess}
        />
      )}

      {viewingProductId && (
        <ProductDetailModal
          productId={viewingProductId}
          initialProduct={viewingProduct}
          onClose={() => setViewingProductId(null)}
        />
      )}

      {deletingId && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-[1px] flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-lg shadow-lg p-5 sm:p-6 max-w-sm w-full">
            <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-2">Устгах уу?</h3>
            <p className="text-sm sm:text-base text-gray-600 mb-4">
              Та энэ бүтээгдэхүүнийг устгахдаа итгэлтэй байна уу? Энэ үйлдлийг буцааж болохгүй.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeletingId(null)}
                className="flex-1 px-4 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 active:bg-gray-100 rounded-lg focus:outline-none transition-all touch-manipulation flex items-center justify-center gap-2"
              >
                <Undo2 aria-hidden className="h-4 w-4" />
                Цуцлах
              </button>
              <button
                onClick={() => handleDelete(deletingId)}
                className="flex-1 px-4 py-2.5 text-sm font-medium text-red-600 bg-red-50 border border-red-200 hover:bg-red-100 active:bg-red-200 rounded-lg focus:outline-none transition-all touch-manipulation flex items-center justify-center gap-2"
              >
                <Trash2 aria-hidden className="h-4 w-4" />
                Устгах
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


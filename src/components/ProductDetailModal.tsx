'use client';

import { useEffect, useMemo, useState } from 'react';
import { X, Tag, FolderKanban } from 'lucide-react';
import { apiClient, Product, ProductCategory, ProductTag } from '@/lib/api';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'https://job.sutainbuyant.com';

type ProductDetailModalProps = {
  productId: number | null;
  initialProduct?: Product | null;
  onClose: () => void;
};

function normalizeProductResponse(data: any): Product | null {
  if (!data) return null;
  if (typeof data === 'object') {
    if ('data' in data && typeof (data as any).data === 'object') {
      return (data as any).data as Product;
    }
    return data as Product;
  }
  return null;
}

export function ProductDetailModal({ productId, initialProduct = null, onClose }: ProductDetailModalProps) {
  const [product, setProduct] = useState<Product | null>(normalizeProductResponse(initialProduct));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setProduct(normalizeProductResponse(initialProduct));
  }, [initialProduct, productId]);

  useEffect(() => {
    if (!productId) return;

    let active = true;
    const fetchProduct = async () => {
      try {
        setLoading(true);
        const data = await apiClient.getProduct(productId);
        if (active) {
          const normalized = normalizeProductResponse(data);
          if (normalized) {
            setProduct(normalized);
            setError('');
          } else {
            setError('Бүтээгдэхүүний мэдээлэл олдсонгүй');
          }
        }
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : 'Бүтээгдэхүүний мэдээлэл авахад алдаа гарлаа');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchProduct();

    return () => {
      active = false;
    };
  }, [productId]);

  const photoUrl = useMemo(() => {
    if (!product?.photo) return '';

    const photo = product.photo as any;

    if (typeof photo === 'string') {
      if (photo.startsWith('http')) return photo;
      if (photo.startsWith('/')) return `${API_BASE_URL}${photo}`;
      return `${API_BASE_URL}/storage/${photo}`;
    }

    if (typeof photo === 'object') {
      const photoValue = photo.url || photo.path || photo.name || photo.filename || '';
      if (!photoValue) return '';
      if (photoValue.startsWith('http')) return photoValue;
      if (photoValue.startsWith('/')) return `${API_BASE_URL}${photoValue}`;
      return `${API_BASE_URL}/storage/${photoValue}`;
    }

    return '';
  }, [product]);

  const categoryNames = useMemo(() => {
    if (!product?.categories) return [];
    return (product.categories as Array<ProductCategory | number>)
      .map((category) => (typeof category === 'object' ? category.name : undefined))
      .filter((name): name is string => Boolean(name));
  }, [product]);

  const tagNames = useMemo(() => {
    if (!product?.tags) return [];
    return (product.tags as Array<ProductTag | number>)
      .map((tag) => (typeof tag === 'object' ? tag.name : undefined))
      .filter((name): name is string => Boolean(name));
  }, [product]);

  if (!productId) {
    return null;
  }

  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-[1px] flex items-center justify-center z-50 px-4 py-6 overflow-y-auto">
      <div className="bg-white rounded-xl shadow-xl max-w-3xl w-full my-auto max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between border-b border-gray-200 px-5 py-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900">Бүтээгдэхүүний дэлгэрэнгүй</h2>
            {product?.name && <p className="text-sm text-gray-500 mt-1">{product.name}</p>}
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 focus:outline-none transition-colors"
            aria-label="Хаах"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="px-5 py-5 sm:py-6">
          {loading && (
            <div className="flex flex-col items-center justify-center py-12 text-gray-500 gap-3">
              <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-[#404040] border-r-transparent" />
              <p className="text-sm">Уншиж байна...</p>
            </div>
          )}

          {!loading && error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          {!loading && !error && product && (
            <div className="space-y-5">
              {photoUrl && (
                <div className="rounded-lg overflow-hidden border border-gray-100">
                  <img
                    src={photoUrl}
                    alt={product.name}
                    className="w-full max-h-[320px] object-contain bg-gray-50"
                  />
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <p className="text-xs uppercase tracking-wide text-gray-400">Нэр</p>
                  <p className="text-lg font-semibold text-gray-900">{product.name}</p>
                </div>
                {product.price !== undefined && product.price !== null && (
                  <div className="space-y-2">
                    <p className="text-xs uppercase tracking-wide text-gray-400">Үнэ</p>
                    <p className="text-lg font-semibold text-gray-900">{Math.round(product.price).toLocaleString()} ₮</p>
                  </div>
                )}
              </div>

              {product.description && (
                <div className="space-y-2">
                  <p className="text-xs uppercase tracking-wide text-gray-400">Тайлбар</p>
                  <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
                    {product.description}
                  </p>
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <FolderKanban className="h-4 w-4" />
                    <span className="uppercase tracking-wide">Ангилал</span>
                  </div>
                  {categoryNames.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {categoryNames.map((name) => (
                        <span
                          key={name}
                          className="inline-flex items-center rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700"
                        >
                          {name}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-gray-500">Ангилал сонгогдоогүй байна.</p>
                  )}
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <Tag className="h-4 w-4" />
                    <span className="uppercase tracking-wide">Таг</span>
                  </div>
                  {tagNames.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {tagNames.map((name) => (
                        <span
                          key={name}
                          className="inline-flex items-center rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700"
                        >
                          {name}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-gray-500">Таг сонгогдоогүй байна.</p>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

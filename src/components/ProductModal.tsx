'use client';

import { useState, useEffect, useRef } from 'react';
import { apiClient, Product, ProductCategory, ProductTag } from '@/lib/api';
import { MultiSelect } from '@/components/ui/multi-select';
import { Toast } from './Toast';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'https://job.sutainbuyant.com';

interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
  onSuccess: () => void;
}

export default function ProductModal({ product, onClose, onSuccess }: ProductModalProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState<number | ''>('');
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [selectedCategories, setSelectedCategories] = useState<number[]>([]);
  const [selectedTags, setSelectedTags] = useState<number[]>([]);
  const [categories, setCategories] = useState<ProductCategory[]>([]);
  const [tags, setTags] = useState<ProductTag[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
     // Load categories and tags
     const loadData = async () => {
       try {
        const categoriesData = await apiClient.getProductCategories();
        let categoryList: ProductCategory[] = [];

        if (Array.isArray(categoriesData)) {
          categoryList = categoriesData;
        } else if (
          categoriesData &&
          typeof categoriesData === 'object' &&
          'data' in categoriesData &&
          Array.isArray((categoriesData as any).data)
        ) {
          categoryList = (categoriesData as any).data;
        } else if (categoriesData && typeof categoriesData === 'object') {
          categoryList = [categoriesData as ProductCategory];
        }

        setCategories(categoryList);

        const tagsData = await apiClient.getProductTags();
        let tagList: ProductTag[] = [];

        if (Array.isArray(tagsData)) {
          tagList = tagsData as ProductTag[];
        } else if (
          tagsData &&
          typeof tagsData === 'object' &&
          'data' in tagsData &&
          Array.isArray((tagsData as any).data)
        ) {
          tagList = (tagsData as any).data;
        } else if (tagsData && typeof tagsData === 'object') {
          tagList = [tagsData as ProductTag];
        }

        setTags(tagList);
      } catch (err) {
        // Failed to load data silently
      }
    };
    loadData();
  }, []);

  useEffect(() => {
    if (product) {
      setName(product.name || '');
      setDescription(product.description || '');
      setPrice(product.price || '');
      
      // Handle photo
      if (product.photo) {
        if (typeof product.photo === 'string') {
          setPhotoPreview(
            product.photo.startsWith('http') 
              ? product.photo 
              : product.photo.startsWith('/')
              ? `${API_BASE_URL}${product.photo}`
              : `${API_BASE_URL}/storage/${product.photo}`
          );
        } else if (typeof product.photo === 'object' && product.photo !== null) {
          const photoObj = product.photo as any;
          const photoValue = photoObj.url || photoObj.path || photoObj.name || photoObj.filename || '';
          if (photoValue) {
            setPhotoPreview(
              photoValue.startsWith('http')
                ? photoValue
                : photoValue.startsWith('/')
                ? `${API_BASE_URL}${photoValue}`
                : `${API_BASE_URL}/storage/${photoValue}`
            );
          }
        }
      }
      
      // Handle categories (could be array of objects or array of IDs)
      if (product.categories) {
        if (Array.isArray(product.categories)) {
          const categoryIds = product.categories.map((cat: any) => 
            typeof cat === 'object' ? cat.id : cat
          );
          setSelectedCategories(categoryIds.filter((id): id is number => typeof id === 'number'));
        }
      }
      
      // Handle tags (could be array of objects or array of IDs)
      if (product.tags) {
        if (Array.isArray(product.tags)) {
          const tagIds = product.tags.map((tag: any) => 
            typeof tag === 'object' ? tag.id : tag
          );
          setSelectedTags(tagIds.filter((id): id is number => typeof id === 'number'));
        }
      }
    } else {
      setName('');
      setDescription('');
      setPrice('');
      setPhotoPreview(null);
      setPhotoFile(null);
      setSelectedCategories([]);
      setSelectedTags([]);
    }
  }, [product]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const supportedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/bmp', 'image/webp'];

      if (!file.type.startsWith('image/')) {
        setError('Зөвхөн зураг файл оруулна уу');
        return;
      }

      if (!supportedTypes.includes(file.type)) {
        setError('Зөвшөөрөгдсөн зурагны формат: JPG, PNG, GIF, BMP эсвэл WebP');
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        setError('Файлын хэмжээ 5MB-аас их байж болохгүй');
        return;
      }

      setPhotoFile(file);
      setError('');

      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const uploadPhoto = async (file: File): Promise<string> => {
     setUploadingPhoto(true);
     try {
      const response = await apiClient.uploadMedia(file);
      const name = (response as any)?.name ?? (response as any)?.data?.name;
      if (!name || typeof name !== 'string') {
        throw new Error('Зураг хадгалах зам буруу байна');
      }
      return name;
    } catch (err) {
      throw new Error(err instanceof Error ? err.message : 'Зураг хадгалахад алдаа гарлаа');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) {
      setError('Бүтээгдэхүүний нэр оруулах шаардлагатай');
      return;
    }

    if (price === '' || price === null) {
      setError('Үнэ оруулах шаардлагатай');
      return;
    }

    const priceNumber = typeof price === 'number' ? price : parseFloat(price as any);
    if (isNaN(priceNumber) || priceNumber < 0) {
      setError('Зөв үнэ оруулна уу');
      return;
    }

    setLoading(true);

    try {
      const normalizeTempPath = (path?: string | null): string => {
        if (!path) return '';
        let normalized = path;

        if (normalized.startsWith(`${API_BASE_URL}/`)) {
          normalized = normalized.replace(`${API_BASE_URL}/`, '');
        }

        if (normalized.startsWith('/')) {
          normalized = normalized.substring(1);
        }

        const tmpIndex = normalized.indexOf('tmp/uploads');
        if (tmpIndex !== -1) {
          normalized = normalized.substring(tmpIndex);
        }

        if (normalized.startsWith('storage/')) {
          normalized = normalized.replace(/^storage\//, '');
        }

        return normalized;
      };

      let photoName = '';

      if (product?.photo) {
        if (typeof product.photo === 'string') {
          photoName = normalizeTempPath(product.photo);
        } else if (typeof product.photo === 'object' && product.photo !== null) {
          const photoObj = product.photo as any;
          photoName = normalizeTempPath(photoObj.path || photoObj.name || photoObj.file_name || photoObj.fileName || photoObj.url);
        }
      }

      if (photoFile) {
        const uploadResponse = await uploadPhoto(photoFile);
        photoName = normalizeTempPath(uploadResponse);
      }

      if (!product && !photoName) {
        setError('Зураг оруулах шаардлагатай');
        setLoading(false);
        return;
      }

      // Create or update product
      if (product) {
        const photoPayload = photoFile ? photoName : undefined;
        await apiClient.updateProduct(
          product.id,
          name.trim(),
          description.trim(),
          priceNumber,
          photoPayload,
          selectedCategories,
          selectedTags
        );
      } else {
        await apiClient.createProduct(
          name.trim(),
          description.trim(),
          priceNumber,
          photoName,
          selectedCategories,
          selectedTags
        );
      }

      onSuccess();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Алдаа гарлаа';
      setError(errorMessage);
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-[1px] flex items-center justify-center z-50 px-4 py-6 overflow-y-auto">
      <div className="bg-white rounded-lg shadow-lg p-5 sm:p-6 max-w-2xl w-full my-auto max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4 sm:mb-6">
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900">
            {product ? 'Бүтээгдэхүүн засах' : 'Шинэ бүтээгдэхүүн'}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 active:text-gray-900 focus:outline-none transition-colors p-1"
            aria-label="Хаах"
          >
            <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1.5 sm:mb-2">
              Нэр <span className="text-red-500">*</span>
            </label>
            <input
              id="name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2.5 sm:py-3 text-sm sm:text-base text-gray-900 bg-white border border-gray-300 rounded-lg focus:outline-none transition-all touch-manipulation placeholder:text-gray-400"
              placeholder="Бүтээгдэхүүний нэр"
              disabled={loading}
            />
          </div>

          <div>
            <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1.5 sm:mb-2">
              Тайлбар
            </label>
            <textarea
              id="description"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-4 py-2.5 sm:py-3 text-sm sm:text-base text-gray-900 bg-white border border-gray-300 rounded-lg focus:outline-none transition-all touch-manipulation placeholder:text-gray-400 resize-none"
              placeholder="Бүтээгдэхүүний тайлбар"
              disabled={loading}
            />
          </div>

          <div>
            <label htmlFor="price" className="block text-sm font-medium text-gray-700 mb-1.5 sm:mb-2">
              Үнэ <span className="text-red-500">*</span>
            </label>
            <input
              id="price"
              type="number"
              step="0.01"
              min="0"
              required
              value={price}
              onChange={(e) => setPrice(e.target.value === '' ? '' : parseFloat(e.target.value))}
              className="w-full px-4 py-2.5 sm:py-3 text-sm sm:text-base text-gray-900 bg-white border border-gray-300 rounded-lg focus:outline-none transition-all touch-manipulation placeholder:text-gray-400"
              placeholder="0"
              disabled={loading}
            />
          </div>

          <div>
            <label htmlFor="photo" className="block text-sm font-medium text-gray-700 mb-1.5 sm:mb-2">
              Зураг {!product && <span className="text-red-500">*</span>}
            </label>
            <input
              ref={fileInputRef}
              id="photo"
              type="file"
              accept="image/png,image/jpeg,image/jpg,image/gif,image/bmp,image/webp"
              onChange={handleFileChange}
              className="hidden"
              disabled={loading || uploadingPhoto}
            />
            <div className="space-y-3">
              {photoPreview && (
                <div className="relative aspect-video bg-gray-100 rounded-lg overflow-hidden">
                  <img
                    src={photoPreview}
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />
                  {photoFile && (
                    <button
                      type="button"
                      onClick={() => {
                        setPhotoFile(null);
                        if (product?.photo) {
                          if (typeof product.photo === 'string') {
                            setPhotoPreview(
                              product.photo.startsWith('http')
                                ? product.photo
                                : product.photo.startsWith('/')
                                ? `${API_BASE_URL}${product.photo}`
                                : `${API_BASE_URL}/storage/${product.photo}`
                            );
                          }
                        } else {
                          setPhotoPreview(null);
                        }
                        if (fileInputRef.current) {
                          fileInputRef.current.value = '';
                        }
                      }}
                      className="absolute top-2 right-2 bg-black bg-opacity-50 text-white rounded-full p-1.5 hover:bg-opacity-70 focus:outline-none transition-all"
                      aria-label="Зургийг арилгах"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  )}
                </div>
              )}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={loading || uploadingPhoto}
                className="w-full px-4 py-2.5 sm:py-3 text-sm sm:text-base font-medium text-gray-700 bg-white border-2 border-dashed border-gray-300 hover:border-gray-400 active:bg-gray-50 rounded-lg focus:outline-none transition-all touch-manipulation disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {photoPreview ? 'Зураг солих' : uploadingPhoto ? 'Хадгалж байна...' : 'Зураг сонгох'}
              </button>
            
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-gray-700">
              Ангилал
            </label>
            <MultiSelect
              options={categories.map((category) => ({
                value: category.id,
                label: category.name,
              }))}
              value={selectedCategories}
              onChange={setSelectedCategories}
              disabled={loading}
              placeholder={
                categories.length === 0 ? 'Ангилал үүсээгүй байна' : 'Ангилал сонгох'
              }
              emptyText="Ангилал олдсонгүй"
            />
        
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-gray-700">
              Таг
            </label>
            <MultiSelect
              options={tags.map((tag) => ({
                value: tag.id,
                label: tag.name,
              }))}
              value={selectedTags}
              onChange={setSelectedTags}
              disabled={loading}
              placeholder={tags.length === 0 ? 'Таг үүсээгүй байна' : 'Таг сонгох'}
              emptyText="Таг олдсонгүй"
            />
         
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2.5 sm:py-3 text-sm sm:text-base font-medium text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 active:bg-gray-100 rounded-lg focus:outline-none transition-all touch-manipulation"
              disabled={loading || uploadingPhoto}
            >
              Цуцлах
            </button>
            <button
              type="submit"
              disabled={loading || uploadingPhoto}
              className="flex-1 px-4 py-2.5 sm:py-3 text-sm sm:text-base font-medium text-white bg-[#404040] hover:bg-black active:bg-black rounded-lg focus:outline-none transition-all touch-manipulation disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading
                ? uploadingPhoto
                  ? 'Хадгалж байна...'
                  : 'Хадгалж байна...'
                : product
                  ? 'Хадгалах'
                  : 'Үүсгэх'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}


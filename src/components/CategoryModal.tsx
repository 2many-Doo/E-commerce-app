'use client';

import { useState, useEffect, useRef } from 'react';
import { apiClient, ProductCategory } from '@/lib/api';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'https://job.sutainbuyant.com';

interface CategoryModalProps {
  category: ProductCategory | null;
  onClose: () => void;
  onSuccess: () => void;
}

export default function CategoryModal({ category, onClose, onSuccess }: CategoryModalProps) {
  const [name, setName] = useState('');
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (category) {
      setName(category.name || '');
      if (category.photo) {
        setPhotoPreview(`${API_BASE_URL}/storage/${category.photo}`);
      } else {
        setPhotoPreview(null);
      }
    } else {
      setName('');
      setPhotoPreview(null);
      setPhotoFile(null);
    }
  }, [category]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate image file
      if (!file.type.startsWith('image/')) {
        setError('Зөвхөн зураг файл оруулна уу');
        return;
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        setError('Файлын хэмжээ 5MB-аас их байж болохгүй');
        return;
      }

      setPhotoFile(file);
      setError('');

      // Create preview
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
      return response.name;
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
      setError('Ангиллын нэр оруулах шаардлагатай');
      return;
    }

    setLoading(true);

    try {
      let photoName = '';
      
      // Get existing photo name if editing
      if (category?.photo) {
        if (typeof category.photo === 'string') {
          // If it's already a full path, extract just the filename part
          if (category.photo.includes('/storage/') || category.photo.includes('storage/')) {
            photoName = category.photo.split('storage/').pop() || category.photo;
          } else if (category.photo.startsWith('/')) {
            photoName = category.photo.substring(1);
          } else {
            photoName = category.photo;
          }
        } else if (typeof category.photo === 'object' && category.photo !== null) {
          const photoObj = category.photo as any;
          const photoValue = photoObj.name || photoObj.filename || photoObj.path || '';
          if (photoValue.includes('/storage/') || photoValue.includes('storage/')) {
            photoName = photoValue.split('storage/').pop() || photoValue;
          } else if (photoValue.startsWith('/')) {
            photoName = photoValue.substring(1);
          } else {
            photoName = photoValue;
          }
        }
      }

      // Upload new photo if selected
      if (photoFile) {
        const uploadResponse = await uploadPhoto(photoFile);
        // Media API response name should be used as-is (e.g., "tmp/uploads/filename.jpg")
        // Remove leading slash if present, but keep the rest as-is
        if (uploadResponse.startsWith('/')) {
          photoName = uploadResponse.substring(1);
        } else {
          photoName = uploadResponse;
        }
      }

      // Create or update category
      if (category) {
        await apiClient.updateProductCategory(category.id, name.trim(), photoName);
      } else {
        if (!photoName) {
          setError('Зураг оруулах шаардлагатай');
          setLoading(false);
          return;
        }
        await apiClient.createProductCategory(name.trim(), photoName);
      }

      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Алдаа гарлаа');
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-[1px] flex items-center justify-center z-50 px-4 py-6 overflow-y-auto">
      <div className="bg-white rounded-lg shadow-lg p-5 sm:p-6 max-w-md w-full my-auto">
        <div className="flex items-center justify-between mb-4 sm:mb-6">
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900">
            {category ? 'Ангилал засах' : 'Шинэ ангилал'}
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
              Ангиллын нэр
            </label>
            <input
              id="name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2.5 sm:py-3 text-sm sm:text-base text-gray-900 bg-white border border-gray-300 rounded-lg focus:outline-none transition-all touch-manipulation placeholder:text-gray-400"
              placeholder="Ангиллын нэр"
              disabled={loading}
            />
          </div>  
          <div>
            <label htmlFor="photo" className="block text-sm font-medium text-gray-700 mb-1.5 sm:mb-2">
              Зураг {!category && <span className="text-red-500">*</span>}
            </label>
            <input
              ref={fileInputRef}
              id="photo"
              type="file"
              accept="image/*"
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
                        if (category?.photo) {
                          setPhotoPreview(`${API_BASE_URL}/storage/${category.photo}`);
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
                : category
                  ? 'Хадгалах'
                  : 'Үүсгэх'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}


'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { Toast } from '@/components/Toast';
import { apiClient } from '@/lib/api';

export default function SignUpPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const { checkAuth, loading: authLoading } = useAuth();
  const router = useRouter();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!formData.name.trim()) {
      setError('Нэр оруулах шаардлагатай');
      return;
    }

    if (!formData.email.trim()) {
      setError('Имэйл хаяг оруулах шаардлагатай');
      return;
    }

    if (!formData.email.includes('@')) {
      setError('Зөв имэйл хаяг оруулна уу');
      return;
    }

    if (!formData.password) {
      setError('Нууц үг оруулах шаардлагатай');
      return;
    }

    if (formData.password.length < 6) {
      setError('Нууц үг хамгийн багадаа 6 тэмдэгт байх ёстой');
      return;
    }

    if (!formData.confirmPassword) {
      setError('Нууц үг давтах шаардлагатай');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Нууц үгүүд таарахгүй байна');
      return;
    }

    const termsCheckbox = document.getElementById('terms') as HTMLInputElement;
    if (!termsCheckbox || !termsCheckbox.checked) {
      setError('Үйлчилгээний нөхцөл зөвшөөрөх шаардлагатай');
      return;
    }

    setLoading(true);

    try {
      await apiClient.register(
        formData.name,
        formData.email,
        formData.password,
        formData.confirmPassword
      );
      await checkAuth(); // Update user state in AuthContext
      setSuccess('Амжилттай бүртгүүллээ!');
      
      // Show toast for 1 second before navigating
      setTimeout(() => {
        router.push('/');
      }, 1000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Бүртгүүлэхэд алдаа гарлаа');
      setLoading(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-[#404040] border-r-transparent"></div>
          <p className="mt-4 text-gray-600">Уншиж байна...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-6 sm:py-12">
      <div className="w-full max-w-md space-y-6 sm:space-y-8">
        <div className="text-center">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Бүртгүүлэх</h1>
          <p className="mt-2 text-sm sm:text-base text-gray-600">Шинэ бүртгэл үүсгэх</p>
        </div>

        <form
          className="bg-white p-5 sm:p-8 rounded-lg shadow-sm border border-gray-100 space-y-2 sm:space-y-6"
          onSubmit={handleSubmit}
          noValidate
        >

          <div className="space-y-4">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1.5 sm:mb-2">
                Нэр
              </label>
              <input
                id="name"
                name="name"
                type="text"
                autoComplete="name"
                value={formData.name}
                onChange={handleChange}
                className="w-full px-4 py-2.5 sm:py-3 text-sm sm:text-base text-gray-900 bg-white border border-gray-300 rounded-lg focus:outline-none transition-all touch-manipulation placeholder:text-gray-400 disabled:bg-gray-50 disabled:text-gray-500"
                placeholder="Таны нэр"
                disabled={loading}
              />
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1.5 sm:mb-2">
                Имэйл хаяг
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                value={formData.email}
                onChange={handleChange}
                className="w-full px-4 py-2.5 sm:py-3 text-sm sm:text-base text-gray-900 bg-white border border-gray-300 rounded-lg focus:outline-none transition-all touch-manipulation placeholder:text-gray-400 disabled:bg-gray-50 disabled:text-gray-500"
                placeholder="таны_имэйл@example.com"
                disabled={loading}
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1.5 sm:mb-2">
                Нууц үг
              </label>
              <div className="relative">
                <input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                  value={formData.password}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 sm:py-3 text-sm sm:text-base text-gray-900 bg-white border border-gray-300 rounded-lg focus:outline-none transition-all pr-12 touch-manipulation placeholder:text-gray-400 disabled:bg-gray-50 disabled:text-gray-500"
                  placeholder="••••••••"
                  minLength={6}
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-2/3 -translate-y-1/2 p-2 -m-2 text-gray-500 hover:text-gray-700 active:text-gray-900 focus:outline-none touch-manipulation"
                  disabled={loading}
                  aria-label={showPassword ? 'Нууц үг нуух' : 'Нууц үг харуулах'}
                >
                  {showPassword ? (
                    <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                    </svg>
                  ) : (
                    <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  )}
                </button>
              </div>
              <p className="mt-1.5 text-xs sm:text-sm text-gray-500">Хамгийн багадаа 6 тэмдэгт</p>
            </div>

            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-1.5 sm:mb-2">
                Нууц үг давтах
              </label>
              <div className="relative">
                <input
                id="confirmPassword"
                name="confirmPassword"
                type={showConfirmPassword ? 'text' : 'password'}
                autoComplete="new-password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 sm:py-3 text-sm sm:text-base text-gray-900 bg-white border border-gray-300 rounded-lg focus:outline-none transition-all pr-12 touch-manipulation placeholder:text-gray-400 disabled:bg-gray-50 disabled:text-gray-500"
                  placeholder="••••••••"
                  minLength={6}
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-2/3 -translate-y-1/2 p-2 -m-2 text-gray-500 hover:text-gray-700 active:text-gray-900 focus:outline-none touch-manipulation"
                  disabled={loading}
                  aria-label={showConfirmPassword ? 'Нууц үг нуух' : 'Нууц үг харуулах'}
                >
                  {showConfirmPassword ? (
                    <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                    </svg>
                  ) : (
                    <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  )}
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-start">
            <input
              id="terms"
              name="terms"
              type="checkbox"
              className="h-4 w-4 sm:h-5 sm:w-5 mt-0.5 sm:mt-1 text-blue-600 focus:outline-none border-gray-300 rounded touch-manipulation flex-shrink-0"
              disabled={loading}
            />
            <label htmlFor="terms" className="ml-2 sm:ml-2.5 block text-xs sm:text-sm text-gray-700 leading-relaxed">
              Би{' '}
              <Link href="#" className="text-blue-600 hover:text-blue-500 active:text-blue-700 touch-manipulation">
                Үйлчилгээний нөхцөл
              </Link>{' '}
              болон{' '}
              <Link href="#" className="text-blue-600 hover:text-blue-500 active:text-blue-700 touch-manipulation">
                Нууцлалын бодлого
              </Link>{' '}
              -т зөвшөөрч байна
            </label>
          </div>

          <div>
            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center py-3.5 sm:py-4 px-4 border border-transparent rounded-lg shadow-sm text-base sm:text-lg font-medium text-white bg-[#404040] hover:bg-black active:bg-black focus:outline-none transition-all disabled:opacity-50 disabled:cursor-not-allowed touch-manipulation min-h-[48px]"
            >
              {loading ? 'Бүртгүүлж байна...' : 'Бүртгүүлэх'}
            </button>
          </div>

          <div className="text-center pt-2">
            <p className="text-sm sm:text-base text-gray-600">
              Аль хэдийн бүртгэлтэй юу?{' '}
              <Link href="/signin" className="font-medium text-blue-600 hover:text-blue-500 active:text-blue-700 touch-manipulation">
                Нэвтрэх
              </Link>
            </p>
          </div>
        </form>
      </div>
      {error && (
        <Toast
          message={error}
          type="error"
          onClose={() => setError('')}
          duration={5000}
        />
      )}
      {success && (
        <Toast
          message={success}
          type="success"
          onClose={() => setSuccess('')}
          duration={3000}
        />
      )}
    </div>
  );
}


const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'https://job.sutainbuyant.com';

export interface LoginResponse {
  token?: string;
  user?: {
    id: number;
    name: string;
    email: string;
  };
  message?: string;
}

export interface RegisterResponse {
  user?: {
    id: number;
    name: string;
    email: string;
  };
  token?: string;
  message?: string;
}

export interface User {
  id: number;
  name: string;
  email: string;
  email_verified_at?: string;
  created_at?: string;
  updated_at?: string;
}

class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const token = this.getToken();
    const url = `${this.baseUrl}${endpoint}`;

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      ...(options.headers as Record<string, string> || {}),
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const config: RequestInit = {
      ...options,
      headers,
    };

    try {
      const response = await fetch(url, config);
      
      // Handle empty response (e.g., for DELETE requests)
      const contentType = response.headers.get('content-type');
      const isJson = contentType && contentType.includes('application/json');
      
      // Read response as text first (we can only read once)
      let responseText = '';
      try {
        responseText = await response.text();
      } catch (textError) {
        // If we can't read the response, it might be empty
        if (!response.ok) {
          throw new Error(`Request failed: ${response.status} ${response.statusText}`);
        }
        // If ok but empty, return empty object
        return {} as T;
      }
      
      if (!response.ok) {
        let errorMessage = 'Алдаа гарлаа';
        let errorData: any = null;
        
        if (responseText.trim() && isJson) {
          try {
            errorData = JSON.parse(responseText);
            errorMessage = errorData.message || errorData.error || errorMessage;
            
            // Log detailed error for debugging (only in development)
            if (process.env.NODE_ENV === 'development') {
              console.error('API Error Response:', {
                status: response.status,
                statusText: response.statusText,
                url: url,
                data: errorData,
              });
            }
          } catch {
            // If JSON parsing fails, use status text or response text
            errorMessage = response.statusText || responseText || errorMessage;
            if (process.env.NODE_ENV === 'development') {
              console.error('API Error (non-JSON):', {
                status: response.status,
                statusText: response.statusText,
                url: url,
                text: responseText.substring(0, 100),
              });
            }
          }
        } else {
          errorMessage = response.statusText || errorMessage;
          if (process.env.NODE_ENV === 'development') {
            console.error('API Error (empty or non-JSON response):', {
              status: response.status,
              statusText: response.statusText,
              url: url,
            });
          }
        }
        
        // Include more details in error message
        if (errorData && errorData.errors) {
          const validationErrors = Object.entries(errorData.errors)
            .map(([key, value]: [string, any]) => `${key}: ${Array.isArray(value) ? value.join(', ') : value}`)
            .join('; ');
          if (validationErrors) {
            errorMessage = `${errorMessage} (${validationErrors})`;
          }
        }
        
        throw new Error(errorMessage);
      }

      // Return empty object for responses with no content (like 204 No Content)
      if (response.status === 204 || !responseText.trim()) {
        return {} as T;
      }

      // Try to parse as JSON if content-type suggests JSON
      if (isJson) {
        try {
          return JSON.parse(responseText) as T;
        } catch (parseError) {
          // If JSON parsing fails but content-type was JSON, throw error
          throw new Error('Response is not valid JSON');
        }
      }

      // If not JSON, return text as is (for text/plain, etc.)
      // This shouldn't happen for our API, but handle gracefully
      return responseText as any;
    } catch (error) {
      if (error instanceof Error) {
        // Enhance error message if it's a network error
        if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
          throw new Error('Сүлжээний алдаа гарлаа. Интернэт холболтоо шалгана уу.');
        }
        throw error;
      }
      throw new Error('Хүлээгдээгүй алдаа гарлаа');
    }
  }

  private getToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('auth_token');
  }

  private setToken(token: string): void {
    if (typeof window !== 'undefined') {
      localStorage.setItem('auth_token', token);
    }
  }

  private removeToken(): void {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('auth_token');
    }
  }

  async login(email: string, password: string): Promise<LoginResponse> {
    const response = await this.request<LoginResponse>('/api/v1/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });

    if (response.token) {
      this.setToken(response.token);
    }

    return response;
  }

  async register(
    name: string,
    email: string,
    password: string,
    passwordConfirmation: string
  ): Promise<RegisterResponse> {
    const response = await this.request<RegisterResponse>('/api/v1/register', {
      method: 'POST',
      body: JSON.stringify({
        name,
        email,
        password,
        password_confirmation: passwordConfirmation,
      }),
    });

    if (response.token) {
      this.setToken(response.token);
    }

    return response;
  }

  async getMe(): Promise<User> {
    return this.request<User>('/api/v1/me', {
      method: 'GET',
    });
  }

  async logout(): Promise<void> {
    try {
      await this.request('/api/v1/logout', {
        method: 'POST',
      });
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      this.removeToken();
    }
  }

  isAuthenticated(): boolean {
    return !!this.getToken();
  }

  // Media upload
  async uploadMedia(file: File): Promise<{ name: string }> {
    const token = this.getToken();
    const url = `${this.baseUrl}/api/v1/media`;

    const formData = new FormData();
    formData.append('file', file);

    const headers: Record<string, string> = {
      'Accept': 'application/json',
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers,
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Файл хадгалахад алдаа гарлаа');
      }

      // Media API returns { name: "tmp/uploads/filename.jpg" }
      return data;
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('Хүлээгдээгүй алдаа гарлаа');
    }
  }

  // Product Categories
  async getProductCategories(): Promise<ProductCategory[]> {
    return this.request<ProductCategory[]>('/api/v1/product-categories', {
      method: 'GET',
    });
  }

  async getProductCategory(id: number): Promise<ProductCategory> {
    return this.request<ProductCategory>(`/api/v1/product-categories/${id}`, {
      method: 'GET',
    });
  }

  async createProductCategory(name: string, photo: string): Promise<ProductCategory> {
    return this.request<ProductCategory>('/api/v1/product-categories', {
      method: 'POST',
      body: JSON.stringify({ name, photo }),
    });
  }

  async updateProductCategory(id: number, name: string, photo: string): Promise<ProductCategory> {
    return this.request<ProductCategory>(`/api/v1/product-categories/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ name, photo }),
    });
  }

  async deleteProductCategory(id: number): Promise<void> {
    return this.request<void>(`/api/v1/product-categories/${id}`, {
      method: 'DELETE',
    });
  }

  // Products
  async getProducts(params?: {
    search?: string;
    category_id?: number;
    tag_id?: number;
    min_price?: number;
    max_price?: number;
  }): Promise<Product[]> {
    let url = '/api/v1/products';
    const queryParams = new URLSearchParams();
    
    if (params) {
      if (params.search) queryParams.append('search', params.search);
      if (params.category_id) queryParams.append('category_id', params.category_id.toString());
      if (params.tag_id) queryParams.append('tag_id', params.tag_id.toString());
      if (params.min_price !== undefined) queryParams.append('min_price', params.min_price.toString());
      if (params.max_price !== undefined) queryParams.append('max_price', params.max_price.toString());
    }
    
    if (queryParams.toString()) {
      url += `?${queryParams.toString()}`;
    }
    
    return this.request<Product[]>(url, {
      method: 'GET',
    });
  }

  async getProduct(id: number): Promise<Product> {
    return this.request<Product>(`/api/v1/products/${id}`, {
      method: 'GET',
    });
  }

  async createProduct(
    name: string,
    description: string,
    price: number,
    photo: string,
    categories: number[],
    tags: number[]
  ): Promise<Product> {
    const body: any = {
      name,
      price,
      photo,
      categories: categories || [],
      tags: tags || [],
    };
    
    if (description) {
      body.description = description;
    }
    
    return this.request<Product>('/api/v1/products', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  }

  async updateProduct(
    id: number,
    name: string,
    description: string,
    price: number,
    photo: string | undefined,
    categories: number[],
    tags: number[]
  ): Promise<Product> {
    const body: any = {
      name,
      price,
      categories: categories || [],
      tags: tags || [],
    };
    
    if (description) {
      body.description = description;
    }

    if (photo !== undefined) {
      body.photo = photo;
    }

    return this.request<Product>(`/api/v1/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(body),
    });
  }

  async deleteProduct(id: number): Promise<void> {
    return this.request<void>(`/api/v1/products/${id}`, {
      method: 'DELETE',
    });
  }

  // Product Tags
  async getProductTags(): Promise<ProductTag[]> {
    return this.request<ProductTag[]>('/api/v1/product-tags', {
      method: 'GET',
    });
  }

  async getProductTag(id: number): Promise<ProductTag> {
    return this.request<ProductTag>(`/api/v1/product-tags/${id}`, {
      method: 'GET',
    });
  }

  async createProductTag(name: string): Promise<ProductTag> {
    return this.request<ProductTag>('/api/v1/product-tags', {
      method: 'POST',
      body: JSON.stringify({ name }),
    });
  }

  async updateProductTag(id: number, name: string): Promise<ProductTag> {
    return this.request<ProductTag>(`/api/v1/product-tags/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ name }),
    });
  }

  async deleteProductTag(id: number): Promise<void> {
    return this.request<void>(`/api/v1/product-tags/${id}`, {
      method: 'DELETE',
    });
  }
}

export interface ProductCategory {
  id: number;
  name: string;
  photo?: string;
  created_at?: string;
  updated_at?: string;
}

export interface ProductTag {
  id: number;
  name: string;
  created_at?: string;
  updated_at?: string;
}

export interface Product {
  id: number;
  name: string;
  description?: string;
  price?: number;
  photo?: string;
  categories?: ProductCategory[] | number[];
  tags?: ProductTag[] | number[];
  created_at?: string;
  updated_at?: string;
}

export const apiClient = new ApiClient(API_BASE_URL);


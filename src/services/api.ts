import axios, { AxiosInstance, AxiosError, AxiosResponse } from 'axios';
import * as SecureStore from 'expo-secure-store';
import { jwtDecode } from 'jwt-decode';
import { ApiResponse, User } from '../types';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000/api';

interface AuthTokenPayload {
  sub: string;
  email: string;
  role: string;
  iat: number;
  exp: number;
}

class ApiService {
  private axiosInstance: AxiosInstance;
  private accessToken: string | null = null;
  private refreshToken: string | null = null;

  constructor() {
    this.axiosInstance = axios.create({
      baseURL: API_BASE_URL,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor
    this.axiosInstance.interceptors.request.use(
      async (config) => {
        if (this.accessToken) {
          config.headers.Authorization = `Bearer ${this.accessToken}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor
    this.axiosInstance.interceptors.response.use(
      (response) => response,
      async (error: AxiosError) => {
        const originalRequest = error.config as any;

        // Handle token expiration
        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;

          if (this.refreshToken) {
            try {
              const response = await this.axiosInstance.post('/auth/refresh', {
                refreshToken: this.refreshToken,
              });

              const { accessToken, refreshToken } = response.data.data;
              await this.setTokens(accessToken, refreshToken);
              originalRequest.headers.Authorization = `Bearer ${accessToken}`;
              return this.axiosInstance(originalRequest);
            } catch (refreshError) {
              // Refresh failed, clear tokens
              await this.clearTokens();
              return Promise.reject(refreshError);
            }
          }
        }

        return Promise.reject(error);
      }
    );
  }

  async initializeTokens() {
    try {
      this.accessToken = await SecureStore.getItemAsync('accessToken');
      this.refreshToken = await SecureStore.getItemAsync('refreshToken');
    } catch (error) {
      console.error('Error initializing tokens:', error);
    }
  }

  private async setTokens(accessToken: string, refreshToken: string) {
    try {
      await SecureStore.setItemAsync('accessToken', accessToken);
      await SecureStore.setItemAsync('refreshToken', refreshToken);
      this.accessToken = accessToken;
      this.refreshToken = refreshToken;
    } catch (error) {
      console.error('Error setting tokens:', error);
    }
  }

  private async clearTokens() {
    try {
      await SecureStore.deleteItemAsync('accessToken');
      await SecureStore.deleteItemAsync('refreshToken');
      this.accessToken = null;
      this.refreshToken = null;
    } catch (error) {
      console.error('Error clearing tokens:', error);
    }
  }

  isTokenExpired(token: string): boolean {
    try {
      const decoded = jwtDecode<AuthTokenPayload>(token);
      const currentTime = Date.now() / 1000;
      return decoded.exp < currentTime;
    } catch {
      return true;
    }
  }

  // Auth endpoints
  async login(email: string, password: string): Promise<ApiResponse<{ user: User; accessToken: string; refreshToken: string }>> {
    const response = await this.axiosInstance.post('/auth/login', {
      email,
      password,
    });
    const { accessToken, refreshToken } = response.data.data;
    await this.setTokens(accessToken, refreshToken);
    return response.data;
  }

  async register(data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    businessName: string;
    businessType: string;
  }): Promise<ApiResponse<{ user: User; accessToken: string; refreshToken: string }>> {
    const response = await this.axiosInstance.post('/auth/register', data);
    const { accessToken, refreshToken } = response.data.data;
    await this.setTokens(accessToken, refreshToken);
    return response.data;
  }

  async logout(): Promise<void> {
    try {
      await this.axiosInstance.post('/auth/logout');
    } finally {
      await this.clearTokens();
    }
  }

  async refreshAccessToken(): Promise<string> {
    if (!this.refreshToken) {
      throw new Error('No refresh token available');
    }

    const response = await this.axiosInstance.post('/auth/refresh', {
      refreshToken: this.refreshToken,
    });

    const { accessToken, refreshToken } = response.data.data;
    await this.setTokens(accessToken, refreshToken);
    return accessToken;
  }

  async resetPasswordRequest(email: string): Promise<ApiResponse<void>> {
    return this.axiosInstance.post('/auth/reset-password-request', { email });
  }

  async resetPassword(token: string, newPassword: string): Promise<ApiResponse<void>> {
    return this.axiosInstance.post('/auth/reset-password', {
      token,
      newPassword,
    });
  }

  async getCurrentUser(): Promise<ApiResponse<User>> {
    return this.axiosInstance.get('/auth/me');
  }

  // Generic request methods
  async get<T = any>(url: string): Promise<AxiosResponse<ApiResponse<T>>> {
    return this.axiosInstance.get(url);
  }

  async post<T = any>(url: string, data?: any): Promise<AxiosResponse<ApiResponse<T>>> {
    return this.axiosInstance.post(url, data);
  }

  async put<T = any>(url: string, data?: any): Promise<AxiosResponse<ApiResponse<T>>> {
    return this.axiosInstance.put(url, data);
  }

  async patch<T = any>(url: string, data?: any): Promise<AxiosResponse<ApiResponse<T>>> {
    return this.axiosInstance.patch(url, data);
  }

  async delete<T = any>(url: string): Promise<AxiosResponse<ApiResponse<T>>> {
    return this.axiosInstance.delete(url);
  }
}

export default new ApiService();

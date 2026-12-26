import axios from 'axios';
import type { Tour, Hotel, Car, Trekking, Booking, CustomTrip, BookingFormData, AuthResponse, AdminStats } from '@/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || '/api';

const api = axios.create({
    baseURL: API_URL,
    headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to admin requests
api.interceptors.request.use((config) => {
    if (typeof window !== 'undefined') {
        const token = localStorage.getItem('admin_token');
        if (token) config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export const SESSION_KEYS = ['admin_token', 'admin_refresh_token', 'admin_user'] as const;
export const clearSession = () => SESSION_KEYS.forEach((key) => localStorage.removeItem(key));

// Concurrent 401s must share one refresh: each refresh token works only once.
let refreshing: Promise<string> | null = null;

export function refreshSession(): Promise<string> {
    refreshing ??= (async () => {
        const refreshToken = localStorage.getItem('admin_refresh_token');
        if (!refreshToken) throw new Error('No refresh token');
        // A bare axios call, so a failure here cannot re-enter the interceptor.
        const res = await axios.post(`${API_URL}/admin/refresh`, { refreshToken });
        const tokens = res.data.data;
        localStorage.setItem('admin_token', tokens.token);
        localStorage.setItem('admin_refresh_token', tokens.refreshToken);
        return tokens.token as string;
    })().finally(() => { refreshing = null; });
    return refreshing;
}

// Handle expired access tokens
api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const request = error.config;
        const isAdminSession = typeof window !== 'undefined' && window.location.pathname.startsWith('/admin');

        if (error.response?.status === 401 && isAdminSession && !request._retry && request.url !== '/admin/login') {
            request._retry = true;
            try {
                request.headers.Authorization = `Bearer ${await refreshSession()}`;
                return api(request);
            } catch {
                clearSession();
                if (!window.location.pathname.includes('/login')) window.location.assign(new URL('/admin/login', window.location.origin));
            }
        }
        return Promise.reject(error);
    }
);

// ─── Tours ────────────────────────────────────────────────────────────────────
export const tourApi = {
    getAll: (params?: Record<string, string>) =>
        api.get<{ success: boolean; data: Tour[] }>('/tours', { params }),
    getById: (id: string) =>
        api.get<{ success: boolean; data: Tour }>(`/tours/${id}`),
    create: (data: FormData) =>
        api.post<{ success: boolean; data: Tour }>('/tours', data, {
            headers: { 'Content-Type': 'multipart/form-data' },
        }),
    update: (id: string, data: FormData) =>
        api.patch<{ success: boolean; data: Tour }>(`/tours/${id}`, data, {
            headers: { 'Content-Type': 'multipart/form-data' },
        }),
    delete: (id: string) => api.delete(`/tours/${id}`),
};

// ─── Hotels ───────────────────────────────────────────────────────────────────
export const hotelApi = {
    getAll: (params?: Record<string, string>) =>
        api.get<{ success: boolean; data: Hotel[] }>('/hotels', { params }),
    getById: (id: string) =>
        api.get<{ success: boolean; data: Hotel }>(`/hotels/${id}`),
    create: (data: FormData) =>
        api.post<{ success: boolean; data: Hotel }>('/hotels', data, {
            headers: { 'Content-Type': 'multipart/form-data' },
        }),
    update: (id: string, data: FormData) =>
        api.patch<{ success: boolean; data: Hotel }>(`/hotels/${id}`, data, {
            headers: { 'Content-Type': 'multipart/form-data' },
        }),
    delete: (id: string) => api.delete(`/hotels/${id}`),
};

// ─── Cars ─────────────────────────────────────────────────────────────────────
export const carApi = {
    getAll: (params?: Record<string, string>) =>
        api.get<{ success: boolean; data: Car[] }>('/cars', { params }),
    getById: (id: string) =>
        api.get<{ success: boolean; data: Car }>(`/cars/${id}`),
    create: (data: FormData) =>
        api.post<{ success: boolean; data: Car }>('/cars', data, {
            headers: { 'Content-Type': 'multipart/form-data' },
        }),
    update: (id: string, data: FormData) =>
        api.patch<{ success: boolean; data: Car }>(`/cars/${id}`, data, {
            headers: { 'Content-Type': 'multipart/form-data' },
        }),
    delete: (id: string) => api.delete(`/cars/${id}`),
};

// ─── Trekkings ────────────────────────────────────────────────────────────────
export const trekkingApi = {
    getAll: (params?: Record<string, string>) =>
        api.get<{ success: boolean; data: Trekking[] }>('/trekkings', { params }),
    getById: (id: string) =>
        api.get<{ success: boolean; data: Trekking }>(`/trekkings/${id}`),
    create: (data: FormData) =>
        api.post<{ success: boolean; data: Trekking }>('/trekkings', data, {
            headers: { 'Content-Type': 'multipart/form-data' },
        }),
    update: (id: string, data: FormData) =>
        api.patch<{ success: boolean; data: Trekking }>(`/trekkings/${id}`, data, {
            headers: { 'Content-Type': 'multipart/form-data' },
        }),
    delete: (id: string) => api.delete(`/trekkings/${id}`),
};

// ─── Bookings ──────────────────────────────────────────────────────────────────
export const bookingApi = {
    create: (data: BookingFormData) =>
        api.post<{ success: boolean; data: Booking }>('/bookings', data),
    getAll: (params?: Record<string, string>) =>
        api.get<{ success: boolean; data: Booking[] }>('/bookings/admin', { params }),
    getById: (id: string) =>
        api.get<{ success: boolean; data: Booking }>(`/bookings/admin/${id}`),
    updateStatus: (id: string, status: string) =>
        api.patch(`/bookings/admin/${id}/status`, { status }),
    track: (bookingNumber: string, email: string) =>
        api.get<{ success: boolean; data: Booking }>('/bookings/track', { params: { bookingNumber, email } }),
};

// ─── Custom Trips ──────────────────────────────────────────────────────────────
export const customTripApi = {
    create: (data: FormData) =>
        api.post<{ success: boolean; data: CustomTrip }>('/custom-trips', data, {
            headers: { 'Content-Type': 'multipart/form-data' },
        }),
    getAll: (params?: Record<string, string>) =>
        api.get<{ success: boolean; data: CustomTrip[] }>('/custom-trips/admin', { params }),
    update: (id: string, data: Partial<CustomTrip>) =>
        api.patch(`/custom-trips/admin/${id}`, data),
};

// ─── Admin Auth ────────────────────────────────────────────────────────────────
export const adminApi = {
    login: (email: string, password: string) =>
        api.post<{ success: boolean; data: AuthResponse }>('/admin/login', { email, password }),
    getProfile: () =>
        api.get<{ success: boolean; data: AuthResponse['admin'] }>('/admin/profile'),
    logout: (refreshToken: string) => api.post('/admin/logout', { refreshToken }),
    getStats: () => api.get<{ success: boolean; data: AdminStats }>('/admin/stats'),
};

export default api;

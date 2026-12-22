
const API_URL = process.env.NEXT_PUBLIC_API_URL;

import { apiFetch } from "@/lib/api-fetch";

export interface Store {
  _id: string;
  name: string;
  slug: string;
  description: string;
  logo?: string;
  banner?: string;
  managerId: string | null;
  address: {
    street: string;
    city: string;
    postalCode?: string;
    country: string;
  };
  phone: string;
  email?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface StoreInput {
  name: string;
  slug: string;
  description: string;
  logo?: string;
  banner?: string;
  managerId?: string | null;
  address: {
    street: string;
    city: string;
    postalCode?: string;
    country: string;
  };
  phone: string;
  email?: string;
}

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

// =========================================
// Common Store Request (Better Auth Cookie)
// =========================================

async function storeRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured.");
  }

  const response = await fetch(`${API_URL}/api/stores${endpoint}`, {
    ...options,
    credentials: "include",
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  const result = (await response.json()) as ApiResponse<T>;

  if (!response.ok || !result.success) {
    throw new Error(
      result.message || `Store request failed (${response.status})`
    );
  }

  return result.data;
}

// =========================================
// JWT Store Request (Store Manager)
// =========================================

async function storeJwtRequest<T>(
  endpoint: string,
  accessToken: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await apiFetch(`/api/stores${endpoint}`, {
    ...options,
    accessToken,
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  const result = (await response.json()) as ApiResponse<T>;

  if (!response.ok || !result.success) {
    throw new Error(
      result.message || `Store request failed (${response.status})`
    );
  }

  return result.data;
}

// =========================================
// Admin APIs
// =========================================

// Get all stores (Admin)
export const getAllStores = () =>
  storeRequest<Store[]>("/admin/all");

// Get active stores (Public)
export const getActiveStores = () =>
  storeRequest<Store[]>("");

// Get store by ID
export const getStoreById = (storeId: string) =>
  storeRequest<Store>(`/${storeId}`);

// Create store (Admin)
export const createStore = (data: StoreInput) =>
  storeRequest<Store>("", {
    method: "POST",
    body: JSON.stringify(data),
  });

// Update store (Admin)
export const updateStore = (
  storeId: string,
  data: Partial<StoreInput>
) =>
  storeRequest<Store>(`/${storeId}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });

// Deactivate store (Admin)
export const deactivateStore = (storeId: string) =>
  storeRequest<{ message: string }>(`/${storeId}/deactivate`, {
    method: "PATCH",
  });

// Activate store (Admin)
export const activateStore = (storeId: string) =>
  storeRequest<{ message: string }>(`/${storeId}/activate`, {
    method: "PATCH",
  });

// =========================================
// Store Manager APIs (JWT Protected)
// =========================================

// Get own store (Store Manager)
export const getMyStore = (accessToken: string) =>
  storeJwtRequest<Store>(
    "/manager/my-store",
    accessToken
  );

// Update own store (Store Manager)
export const updateMyStore = (
  data: Partial<StoreInput>,
  accessToken: string
) =>
  storeJwtRequest<Store>(
    "/manager/my-store",
    accessToken,
    {
      method: "PATCH",
      body: JSON.stringify(data),
    }
  );

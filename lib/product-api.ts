
import type { FeaturedProductsResponse, Product } from "@/types/product";
import { apiFetch } from "@/lib/api-fetch";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

// ===============================
// Types
// ===============================

export interface ProductQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  inStockOnly?: boolean;
  sortBy?: string;
}

export interface ProductPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ProductsResponse {
  success: boolean;
  message: string;
  data: Product[];
  pagination: ProductPagination;
}

type ProductUpdateInput = {
  name?: string;
  slug?: string;
  description?: string;
  image?: string;
  categoryId?: string;
  storeId?: string;
  price?: number;
  discountPrice?: number | null;
  unit?: string;
  stock?: number;
  isActive?: boolean;
  isFeatured?: boolean;
};

interface ProductMutationResponse {
  success: boolean;
  message: string;
  data?: unknown;
}

// ===============================
// Store Manager Product Types
// ===============================

export interface ManagerProductInput {
  name: string;
  slug: string;
  description: string;
  image: string;
  categoryId: string;
  price: number;
  discountPrice?: number | null;
  unit: string;
  stock: number;
}

interface ManagerProductsResponse {
  success: boolean;
  message: string;
  data: Product[];
}

interface ManagerProductResponse {
  success: boolean;
  message: string;
  data?: Product;
}

// ===============================
// API Helper
// ===============================

function getApiUrl(): string {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured");
  }

  return API_URL;
}

// ===============================
// Build Product Query
// ===============================

function buildProductQuery(params: ProductQueryParams = {}) {
  const query = new URLSearchParams();

  query.set("page", String(params.page ?? 1));
  query.set("limit", String(params.limit ?? 8));

  if (params.search?.trim()) {
    query.set("search", params.search.trim());
  }

  if (params.category && params.category !== "all") {
    query.set("category", params.category);
  }

  if (params.minPrice !== undefined) {
    query.set("minPrice", String(params.minPrice));
  }

  if (params.maxPrice !== undefined) {
    query.set("maxPrice", String(params.maxPrice));
  }

  if (params.inStockOnly) {
    query.set("inStockOnly", "true");
  }

  query.set("sortBy", params.sortBy ?? "newest");

  return query.toString();
}

// ===============================
// Featured Products (Public)
// ===============================

export async function getFeaturedProducts(): Promise<Product[]> {
  try {
    const response = await fetch(
      `${getApiUrl()}/api/products/featured`,
      {
        cache: "no-store",
      }
    );

    if (!response.ok) {
      throw new Error(`Featured API Error: ${response.status}`);
    }

    const result: FeaturedProductsResponse = await response.json();

    return result.data ?? [];
  } catch (error) {
    console.error("Featured Products Error:", error);
    return [];
  }
}

// ===============================
// Public: Active Products Only
// ===============================

export async function getAllProducts(
  params: ProductQueryParams = {}
): Promise<ProductsResponse> {
  const query = buildProductQuery(params);

  const response = await fetch(
    `${getApiUrl()}/api/products?${query}`,
    {
      cache: "no-store",
    }
  );

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(
      result.message ||
        `Products API failed with status ${response.status}`
    );
  }

  if (!Array.isArray(result.data) || !result.pagination) {
    throw new Error("Invalid Products API response structure");
  }

  return result as ProductsResponse;
}

// ===============================
// Admin: All Products Including Inactive
// ===============================

export async function getAdminProducts(
  params: ProductQueryParams = {}
): Promise<ProductsResponse> {
  const query = buildProductQuery(params);

  const response = await fetch(
    `${getApiUrl()}/api/products/admin/all?${query}`,
    {
      method: "GET",
      credentials: "include",
      cache: "no-store",
    }
  );

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(
      result.message ||
        `Admin Products API failed with status ${response.status}`
    );
  }

  if (!Array.isArray(result.data) || !result.pagination) {
    throw new Error("Invalid Admin Products API response structure");
  }

  return result as ProductsResponse;
}

// ===============================
// Admin: Update Product Information
// ===============================

export async function updateProduct(
  productId: string,
  data: ProductUpdateInput
): Promise<ProductMutationResponse> {
  const response = await fetch(
    `${getApiUrl()}/api/products/${productId}`,
    {
      method: "PATCH",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    }
  );

  const result: ProductMutationResponse = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Failed to update product");
  }

  return result;
}

// ===============================
// Admin: Activate / Deactivate Product
// ===============================

export async function updateProductStatus(
  productId: string,
  isActive: boolean
): Promise<ProductMutationResponse> {
  const response = await fetch(
    `${getApiUrl()}/api/products/${productId}/status`,
    {
      method: "PATCH",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ isActive }),
    }
  );

  const result: ProductMutationResponse = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(
      result.message || "Failed to update product status"
    );
  }

  return result;
}

// ===============================
// Admin: Enable / Disable Featured Product
// ===============================

export async function updateProductFeatured(
  productId: string,
  isFeatured: boolean
): Promise<ProductMutationResponse> {
  const response = await fetch(
    `${getApiUrl()}/api/products/${productId}/featured`,
    {
      method: "PATCH",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ isFeatured }),
    }
  );

  const result: ProductMutationResponse = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(
      result.message || "Failed to update featured status"
    );
  }

  return result;
}

// ===============================
// Single Product Details (Public)
// ===============================

export async function getProductBySlug(
  slug: string
): Promise<Product> {
  const response = await fetch(
    `${getApiUrl()}/api/products/slug/${encodeURIComponent(slug)}`,
    {
      cache: "no-store",
      credentials: "include",
    }
  );

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Failed to fetch product");
  }

  return result.data as Product;
}

// ===============================
// Store Manager: Get Own Store Products (JWT)
// ===============================

export const getManagerProducts = async (
  accessToken: string
): Promise<Product[]> => {
  const response = await apiFetch(
    "/api/products/manager/my-store",
    {
      method: "GET",
      accessToken,
      cache: "no-store",
    }
  );

  const result: ManagerProductsResponse = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(
      result.message ||
        `Failed to fetch your products (${response.status})`
    );
  }

  return result.data;
};

// ===============================
// Store Manager: Create Product (JWT)
// ===============================

export const createManagerProduct = async (
  data: ManagerProductInput,
  accessToken: string
): Promise<Product> => {
  const response = await apiFetch(
    "/api/products/manager",
    {
      method: "POST",
      accessToken,
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    }
  );

  const result: ManagerProductResponse = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(
      result.message || "Failed to create product"
    );
  }

  if (!result.data) {
    throw new Error(
      "Product was created but no product data was returned"
    );
  }

  return result.data;
};

// ===============================
// Store Manager: Update Own Product (JWT)
// ===============================

export const updateManagerProduct = async (
  productId: string,
  data: Partial<ManagerProductInput>,
  accessToken: string
): Promise<Product> => {
  const response = await apiFetch(
    `/api/products/manager/${encodeURIComponent(productId)}`,
    {
      method: "PATCH",
      accessToken,
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    }
  );

  const result: ManagerProductResponse = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(
      result.message || "Failed to update product"
    );
  }

  if (!result.data) {
    throw new Error(
      "Product was updated but no product data was returned"
    );
  }

  return result.data;
};

// ===============================
// Store Manager: Update Product Stock (JWT)
// ===============================

export const updateManagerProductStock = async (
  productId: string,
  stock: number,
  accessToken: string
): Promise<ProductMutationResponse> => {
  const response = await apiFetch(
    `/api/products/manager/${encodeURIComponent(productId)}/stock`,
    {
      method: "PATCH",
      accessToken,
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ stock }),
    }
  );

  const result: ProductMutationResponse = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(
      result.message || "Failed to update product stock"
    );
  }

  return result;
};

// ===============================
// Store Manager: Activate / Deactivate Product (JWT)
// ===============================

export const updateManagerProductStatus = async (
  productId: string,
  isActive: boolean,
  accessToken: string
): Promise<ProductMutationResponse> => {
  const response = await apiFetch(
    `/api/products/manager/${encodeURIComponent(productId)}/status`,
    {
      method: "PATCH",
      accessToken,
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ isActive }),
    }
  );

  const result: ProductMutationResponse = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(
      result.message || "Failed to update product status"
    );
  }

  return result;
};

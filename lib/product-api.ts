
import type { FeaturedProductsResponse, Product } from "@/types/product";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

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

// Build Product Query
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

// Featured Products
export async function getFeaturedProducts(): Promise<Product[]> {
  try {
    if (!API_URL) {
      throw new Error("NEXT_PUBLIC_API_URL is not configured");
    }

    const response = await fetch(`${API_URL}/api/products/featured`, {
      cache: "no-store",
    });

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

// Public: Active Products Only
export async function getAllProducts(
  params: ProductQueryParams = {}
): Promise<ProductsResponse> {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured");
  }

  const query = buildProductQuery(params);

  const response = await fetch(`${API_URL}/api/products?${query}`, {
    cache: "no-store",
  });

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(
      result.message || `Products API failed with status ${response.status}`
    );
  }

  if (!Array.isArray(result.data) || !result.pagination) {
    throw new Error("Invalid Products API response structure");
  }

  return result as ProductsResponse;
}

// Admin: All Products Including Inactive
export async function getAdminProducts(
  params: ProductQueryParams = {}
): Promise<ProductsResponse> {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured");
  }

  const query = buildProductQuery(params);

  const response = await fetch(
    `${API_URL}/api/products/admin/all?${query}`,
    {
      method: "GET",
      credentials: "include",
      cache: "no-store",
    }
  );

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(
      result.message || `Admin Products API failed with status ${response.status}`
    );
  }

  if (!Array.isArray(result.data) || !result.pagination) {
    throw new Error("Invalid Admin Products API response structure");
  }

  return result as ProductsResponse;
}

// Update Product Information
export async function updateProduct(
  productId: string,
  data: ProductUpdateInput
): Promise<ProductMutationResponse> {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured");
  }

  const response = await fetch(`${API_URL}/api/products/${productId}`, {
    method: "PATCH",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  const result: ProductMutationResponse = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Failed to update product");
  }

  return result;
}

// Activate / Deactivate Product
export async function updateProductStatus(
  productId: string,
  isActive: boolean
): Promise<ProductMutationResponse> {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured");
  }

  const response = await fetch(
    `${API_URL}/api/products/${productId}/status`,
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
    throw new Error(result.message || "Failed to update product status");
  }

  return result;
}

// Enable / Disable Featured Product
export async function updateProductFeatured(
  productId: string,
  isFeatured: boolean
): Promise<ProductMutationResponse> {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured");
  }

  const response = await fetch(
    `${API_URL}/api/products/${productId}/featured`,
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
    throw new Error(result.message || "Failed to update featured status");
  }

  return result;
}

// Single Product Details
export async function getProductBySlug(
  slug: string
): Promise<Product> {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured");
  }

  const response = await fetch(
    `${API_URL}/api/products/slug/${encodeURIComponent(slug)}`,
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
// Store Manager Product API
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

// Get products of manager's own store
export const getManagerProducts = async (): Promise<Product[]> => {
  const response = await fetch(
    `${API_URL}/api/products/manager/my-store`,
    {
      method: "GET",
      credentials: "include",
      cache: "no-store",
    }
  );

  const result: ManagerProductsResponse = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Failed to fetch your products");
  }

  return result.data;
};

// Create product for manager's own store
export const createManagerProduct = async (
  data: ManagerProductInput
): Promise<Product> => {
  const response = await fetch(`${API_URL}/api/products/manager`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  const result: ManagerProductResponse = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Failed to create product");
  }

  if (!result.data) {
    throw new Error("Product was created but no product data was returned");
  }

  return result.data;
};

// Update product of manager's own store
export const updateManagerProduct = async (
  productId: string,
  data: Partial<ManagerProductInput>
): Promise<Product> => {
  const response = await fetch(
    `${API_URL}/api/products/manager/${productId}`,
    {
      method: "PATCH",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    }
  );

  const result: ManagerProductResponse = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Failed to update product");
  }

  if (!result.data) {
    throw new Error("Product was updated but no product data was returned");
  }

  return result.data;
};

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

// Featured Products
export async function getFeaturedProducts(): Promise<Product[]> {
  try {
    if (!API_URL) {
      throw new Error("NEXT_PUBLIC_API_URL is not configured");
    }

    const response = await fetch(
      `${API_URL}/api/products/featured`,
      { cache: "no-store" }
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

// All Products with Server-side Pagination
export async function getAllProducts(
  params: ProductQueryParams = {}
): Promise<ProductsResponse> {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured");
  }

  const query = new URLSearchParams();

  query.set("page", String(params.page ?? 1));
  query.set("limit", String(params.limit ?? 8));

  if (params.search) {
    query.set("search", params.search);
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

  const apiUrl = `${API_URL}/api/products?${query.toString()}`;

  console.log("Products API URL:", apiUrl);

  let response: Response;

  try {
    response = await fetch(apiUrl, {
      cache: "no-store",
    });
  } catch (error) {
    console.error("Network / CORS Error:", error);

    throw new Error(
      "Cannot connect to the Products API. Check backend server, API URL and CORS."
    );
  }

  if (!response.ok) {
    const errorText = await response.text();

    console.error("Products API Response Error:", errorText);

    throw new Error(`Products API failed with status ${response.status}`);
  }

  const result: ProductsResponse = await response.json();

  if (!Array.isArray(result.data) || !result.pagination) {
    throw new Error("Invalid Products API response structure");
  }

  return result;
}

export async function getProductBySlug(
  slug: string
): Promise<Product> {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured");
  }

  const response = await fetch(
    `${API_URL}/api/products/slug/${encodeURIComponent(slug)}`,
    { cache: "no-store" }
  );

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Failed to fetch product");
  }

  return result.data;
}

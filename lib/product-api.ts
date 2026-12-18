
import type { FeaturedProductsResponse } from "@/types/product";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export async function getFeaturedProducts() {
  try {
    const response = await fetch(
      `${API_URL}/api/products/featured`,
      {
        cache: "no-store",
      }
    );

    if (!response.ok) {
      throw new Error("Failed to fetch featured products");
    }

    const result: FeaturedProductsResponse = await response.json();

    return result.data;
  } catch (error) {
    console.error("Featured Products Error:", error);
    return [];
  }
}
export async function getAllProducts() {
  try {
    if (!API_URL) {
      throw new Error("NEXT_PUBLIC_API_URL is not configured");
    }

    const response = await fetch(`${API_URL}/api/products`, {
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error("Failed to fetch all products");
    }

    const result = await response.json();

    return result.data ?? [];
  } catch (error) {
    console.error("All Products Error:", error);
    return [];
  }
}
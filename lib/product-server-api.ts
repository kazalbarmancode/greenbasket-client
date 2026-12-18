
import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { Product } from "@/types/product";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export async function getProductBySlug(
  slug: string
): Promise<Product> {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured");
  }

  const cookieStore = await cookies();
  const cookieHeader = cookieStore.toString();

  const response = await fetch(
    `${API_URL}/api/products/slug/${encodeURIComponent(slug)}`,
    {
      method: "GET",
      headers: {
        Cookie: cookieHeader,
      },
      cache: "no-store",
    }
  );

  const result = await response.json();

  // Redirect unauthenticated users to Sign In
  if (response.status === 401) {
    const callbackURL = `/shop/${slug}`;

    redirect(
      `/signIn?callbackURL=${encodeURIComponent(callbackURL)}`
    );
  }

  // Handle other API errors
  if (!response.ok || !result.success) {
    throw new Error(
      result.message || "Failed to fetch product"
    );
  }

  return result.data as Product;
}


const API_URL = process.env.NEXT_PUBLIC_API_URL;

export interface Category {
  _id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  parentCategoryId: string | null;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface CategoryInput {
  name: string;
  slug: string;
  description: string;
  image: string;
  parentCategoryId?: string | null;
  sortOrder?: number;
}

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

async function categoryRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured.");
  }

  const response = await fetch(`${API_URL}/api/categories${endpoint}`, {
    ...options,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  const result = (await response.json()) as ApiResponse<T>;

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Category request failed.");
  }

  return result.data;
}

// Get all categories (Admin)
export const getAllCategories = () =>
  categoryRequest<Category[]>("/admin/all");

// Create category
export const createCategory = (data: CategoryInput) =>
  categoryRequest<Category>("", {
    method: "POST",
    body: JSON.stringify(data),
  });

// Update category
export const updateCategory = (
  categoryId: string,
  data: Partial<CategoryInput>
) =>
  categoryRequest<Category>(`/${categoryId}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });

// Deactivate category
export const deactivateCategory = (categoryId: string) =>
  categoryRequest<{ message: string }>(`/${categoryId}/deactivate`, {
    method: "PATCH",
  });

// Activate category
export const activateCategory = (categoryId: string) =>
  categoryRequest<{ message: string }>(`/${categoryId}/activate`, {
    method: "PATCH",
  });
// Get active categories (Customer and Store Manager)
export const getActiveCategories = () =>
  categoryRequest<Category[]>("");
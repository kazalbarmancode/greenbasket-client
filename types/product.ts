
export interface Product {
  _id: string;
  name: string;
  slug: string;
  description: string;
  image: string;

  storeName?: string;
  categoryName?: string;

  categoryId?: string;
  storeId?: string;

  price: number;
  discountPrice: number | null;
  unit: string;
  stock: number;

  availability: boolean;
  isActive?: boolean;
  isFeatured?: boolean;
  createdAt?: string | Date;
  updatedAt?: string | Date;
}

export interface FeaturedProductsResponse {
  success: boolean;
  message: string;
  data: Product[];
}

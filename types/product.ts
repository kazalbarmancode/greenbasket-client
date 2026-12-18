
export interface Product {
  _id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  storeName?: string;
  categoryName?: string;
  price: number;
  discountPrice: number | null;
  unit: string;
  stock: number;
  availability: boolean;
  isFeatured?: boolean;
}

export interface FeaturedProductsResponse {
  success: boolean;
  message: string;
  data: Product[];
}

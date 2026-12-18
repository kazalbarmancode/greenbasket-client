export interface CartItem {
  productId: string;
  name: string;
  image: string;
  storeName: string;
  categoryName: string;
  price: number;
  discountPrice: number | null;
  unit: string;
  quantity: number;
  stock: number;
}

export interface CartContextType {
  cartItems: CartItem[];
  addToCart: (item: CartItem) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  cartCount: number;
}
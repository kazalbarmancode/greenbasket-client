
const API_URL = process.env.NEXT_PUBLIC_API_URL;

export interface CustomerOrder {
  _id: string;
  orderNumber: string;
  totalAmount: number;
  orderStatus: string;
  paymentStatus: string;
  createdAt: string;
}

export interface ManagerOrderItem {
  productId: string;
  productName: string;
  productImage: string;
  quantity: number;
  price: number;
  originalSubtotal: number;
  subtotal: number;
  discount: number;
}

export interface ManagerOrder {
  _id: string;
  orderNumber: string;
  customerId: string;
  storeId: string;
  items: ManagerOrderItem[];

  subtotal: number;
  discount: number;
  deliveryCharge: number;
  totalAmount: number;

  paymentMethod: "cod" | "stripe";
  paymentStatus: "pending" | "paid" | "failed" | "refunded";

  orderStatus:
    | "pending"
    | "confirmed"
    | "processing"
    | "shipped"
    | "out_for_delivery"
    | "delivered"
    | "cancelled";

  shippingAddress: {
    fullName: string;
    phone: string;
    address: string;
    city: string;
    postalCode?: string;
  };

  createdAt: string;
  updatedAt: string;
}

// Customer: Get My Orders
export async function getMyOrders(): Promise<CustomerOrder[]> {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured");
  }

  const response = await fetch(
    `${API_URL}/api/orders/my-orders`,
    {
      method: "GET",
      credentials: "include",
      cache: "no-store",
    }
  );

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Failed to fetch orders");
  }

  return result.data;
}

// Customer: Get My Order Count
export async function getMyOrderCount(): Promise<number> {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured");
  }

  const response = await fetch(
    `${API_URL}/api/orders/my-orders/count`,
    {
      method: "GET",
      credentials: "include",
      cache: "no-store",
    }
  );

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Failed to fetch order count");
  }

  return result.data.totalOrders;
}

// Store Manager: Get Own Store Orders
export async function getManagerOrders(): Promise<ManagerOrder[]> {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured");
  }

  const response = await fetch(
    `${API_URL}/api/orders/manager/my-orders`,
    {
      method: "GET",
      credentials: "include",
      cache: "no-store",
    }
  );

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Failed to fetch store orders");
  }

  return result.data;
}

// Store Manager: Update Own Store Order Status
export async function updateManagerOrderStatus(
  orderId: string,
  orderStatus: ManagerOrder["orderStatus"]
): Promise<void> {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured");
  }

  const response = await fetch(
    `${API_URL}/api/orders/manager/${orderId}/status`,
    {
      method: "PATCH",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ orderStatus }),
    }
  );

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Failed to update order status");
  }
}
export interface ManagerSalesReport {
  summary: {
    totalOrders: number;
    totalRevenue: number;
    totalDiscount: number;
    pendingOrders: number;
    processingOrders: number;
    deliveredOrders: number;
  };

  dailySales: {
    date: string;
    revenue: number;
    orders: number;
  }[];

  recentOrders: ManagerOrder[];
}

export const getManagerSales = async (): Promise<ManagerSalesReport> => {
  if (!API_URL) {
    throw new Error("API URL is not configured");
  }

  const response = await fetch(
    `${API_URL}/api/orders/manager/sales`,
    {
      method: "GET",
      credentials: "include",
      cache: "no-store",
    }
  );

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Failed to fetch sales report");
  }

  return result.data;
};

import { apiFetch } from "@/lib/api-fetch";

export type PaymentMethod = "cod" | "stripe";

export type PaymentStatus =
  | "pending"
  | "paid"
  | "failed"
  | "refunded";

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "shipped"
  | "out_for_delivery"
  | "delivered"
  | "cancelled";

export interface CustomerOrder {
  _id: string;
  orderNumber: string;
  totalAmount: number;
  orderStatus: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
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
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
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

// Customer: Get My Orders
export async function getMyOrders(
  accessToken: string
): Promise<CustomerOrder[]> {
  const response = await apiFetch("/api/orders/my-orders", {
    method: "GET",
    accessToken,
    cache: "no-store",
  });

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Failed to fetch orders");
  }

  return result.data;
}

// Customer: Get My Order Count
export async function getMyOrderCount(
  accessToken: string
): Promise<number> {
  const response = await apiFetch("/api/orders/my-orders/count", {
    method: "GET",
    accessToken,
    cache: "no-store",
  });

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Failed to fetch order count");
  }

  return result.data.totalOrders;
}

// Store Manager: Get Own Store Orders
export async function getManagerOrders(
  accessToken: string
): Promise<ManagerOrder[]> {
  const response = await apiFetch("/api/orders/manager/my-orders", {
    method: "GET",
    accessToken,
    cache: "no-store",
  });

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Failed to fetch store orders");
  }

  return result.data;
}

// Store Manager: Update Own Store Order Status
export async function updateManagerOrderStatus(
  orderId: string,
  orderStatus: OrderStatus,
  accessToken: string
): Promise<void> {
  const response = await apiFetch(
    `/api/orders/manager/${orderId}/status`,
    {
      method: "PATCH",
      accessToken,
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

// Store Manager: Get Sales Report
export const getManagerSales = async (
  accessToken: string
): Promise<ManagerSalesReport> => {
  const response = await apiFetch("/api/orders/manager/sales", {
    method: "GET",
    accessToken,
    cache: "no-store",
  });

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(
      result.message || "Failed to fetch sales report"
    );
  }

  return result.data;
};

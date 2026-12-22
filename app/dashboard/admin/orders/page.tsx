"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

import { authClient } from "@/lib/auth-client";
import { useJwt } from "@/providers/JwtProvider";
import { apiFetch } from "@/lib/api-fetch";

import {
  Search,
  ShoppingBag,
  Clock,
  CheckCircle2,
  RefreshCw,
  Loader2,
  AlertCircle,
  Eye,
  X,
  Package,
  MapPin,
  CalendarDays,
  CreditCard,
  UserRound,
  Filter,
} from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

type OrderStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "shipped"
  | "out_for_delivery"
  | "delivered"
  | "cancelled";

type PaymentStatus = "pending" | "paid" | "failed" | "refunded";

interface OrderItem {
  productId: string;
  productName: string;
  productImage?: string;
  quantity: number;
  price: number;
  originalSubtotal: number;
  subtotal: number;
  discount: number;
}

interface Order {
  _id: string;
  orderNumber: string;
  customerId: string;
  storeId: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  deliveryCharge: number;
  totalAmount: number;
  paymentMethod: "cod" | "stripe";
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

interface OrdersResponse {
  success: boolean;
  message?: string;
  data: Order[];
}

interface ApiError extends Error {
  status?: number;
}

const ORDER_STATUSES: OrderStatus[] = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "out_for_delivery",
  "delivered",
  "cancelled",
];

const STATUS_STYLES: Record<OrderStatus, string> = {
  pending: "bg-amber-100 text-amber-700",
  confirmed: "bg-blue-100 text-blue-700",
  processing: "bg-indigo-100 text-indigo-700",
  shipped: "bg-purple-100 text-purple-700",
  out_for_delivery: "bg-orange-100 text-orange-700",
  delivered: "bg-green-100 text-green-700",
  cancelled: "bg-red-100 text-red-700",
};

const PAYMENT_STYLES: Record<PaymentStatus, string> = {
  pending: "bg-amber-100 text-amber-700",
  paid: "bg-green-100 text-green-700",
  failed: "bg-red-100 text-red-700",
  refunded: "bg-purple-100 text-purple-700",
};

const formatStatus = (status: string) =>
  status.replaceAll("_", " ").replace(/\b\w/g, (char) =>
    char.toUpperCase()
  );

const formatCurrency = (amount: number) =>
  `৳${Number(amount || 0).toLocaleString("en-BD")}`;

async function parseResponse<T>(response: Response): Promise<T> {
  const result = await response.json();

  if (!response.ok || !result.success) {
    const error = new Error(
      result.message || "Something went wrong."
    ) as ApiError;

    error.status = response.status;
    throw error;
  }

  return result as T;
}

export default function AdminOrdersPage() {
  const router = useRouter();

  const { data: session, isPending } = authClient.useSession();

  const {
    accessToken,
    isTokenLoading,
    refreshAccessToken,
  } = useJwt();

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [paymentFilter, setPaymentFilter] = useState("all");
  const [updatingId, setUpdatingId] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const role = session?.user
  ? (session.user as { role?: string }).role
  : undefined;
  // JWT request helper with automatic token refresh.
  const runWithFreshToken = useCallback(
    async (
      request: (token: string) => Promise<Response>
    ): Promise<Response> => {
      if (!API_URL) {
        throw new Error("API URL is not configured.");
      }

      let token = accessToken;

      if (!token) {
        token = await refreshAccessToken();
      }

      if (!token) {
        toast.error("Please login to continue.");
        router.replace(
          "/sign-in?callbackURL=/dashboard/admin/orders"
        );
        throw new Error("Authentication required.");
      }

      let response = await request(token);

      if (response.status === 401) {
        const newToken = await refreshAccessToken();

        if (!newToken) {
          toast.error("Your session has expired. Please login again.");

          router.replace(
            "/sign-in?callbackURL=/dashboard/admin/orders"
          );

          throw new Error("Authentication required.");
        }

        response = await request(newToken);
      }

      if (response.status === 401) {
        toast.error("Authentication failed. Please login again.");

        router.replace(
          "/sign-in?callbackURL=/dashboard/admin/orders"
        );

        throw new Error("Authentication failed.");
      }

      return response;
    },
    [accessToken, refreshAccessToken, router]
  );

  // Fetch all orders.
  const fetchOrders = useCallback(
    async (showSuccess = false) => {
      try {
        setLoading(true);
        setError("");

        const response = await runWithFreshToken((token) =>
          apiFetch("/api/orders/admin/all", {
            method: "GET",
            accessToken: token,
            cache: "no-store",
          })
        );

        const result = await parseResponse<OrdersResponse>(response);

        setOrders(
          Array.isArray(result.data) ? result.data : []
        );

        if (showSuccess) {
          toast.success("Orders refreshed successfully.");
        }
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : "Failed to load orders.";

        setError(message);

        if (message !== "Authentication required." &&
            message !== "Authentication failed.") {
          toast.error(message);
        }
      } finally {
        setLoading(false);
      }
    },
    [runWithFreshToken]
  );

  // Authentication and role verification.
  useEffect(() => {
    if (isPending || isTokenLoading) return;

    if (!session?.user || !accessToken) {
      toast.error("Please login to access admin orders.");

      router.replace(
        "/sign-in?callbackURL=/dashboard/admin/orders"
      );
      return;
    }

    if (role !== "admin") {
      toast.error("Admin permission required.");

      if (role === "store_manager") {
        router.replace("/dashboard/store-manager");
      } else if (role === "customer") {
        router.replace("/dashboard");
      } else {
        router.replace("/");
      }
    }
  }, [
    isPending,
    isTokenLoading,
    session,
    accessToken,
    role,
    router,
  ]);

  // Initial order loading.
  useEffect(() => {
    if (isPending || isTokenLoading) return;
    if (!session?.user || !accessToken || role !== "admin") return;

    let cancelled = false;

    Promise.resolve().then(() => {
      if (!cancelled) {
        void fetchOrders();
      }
    });

    return () => {
      cancelled = true;
    };
  }, [
    isPending,
    isTokenLoading,
    session,
    accessToken,
    role,
    fetchOrders,
  ]);

  // Search and filters.
  const filteredOrders = useMemo(() => {
    const searchValue = search.trim().toLowerCase();

    return orders.filter((order) => {
      const matchesSearch =
        order.orderNumber?.toLowerCase().includes(searchValue) ||
        order.shippingAddress?.fullName
          ?.toLowerCase()
          .includes(searchValue) ||
        order.shippingAddress?.phone
          ?.toLowerCase()
          .includes(searchValue);

      const matchesStatus =
        statusFilter === "all" ||
        order.orderStatus === statusFilter;

      const matchesPayment =
        paymentFilter === "all" ||
        order.paymentStatus === paymentFilter;

      return matchesSearch && matchesStatus && matchesPayment;
    });
  }, [orders, search, statusFilter, paymentFilter]);

  // Update order status.
  const handleStatusChange = async (
    order: Order,
    nextStatus: OrderStatus
  ) => {
    if (order.orderStatus === nextStatus) return;

    const confirmed = window.confirm(
      `Change order ${order.orderNumber} status to ${formatStatus(nextStatus)}?`
    );

    if (!confirmed) return;

    try {
      setUpdatingId(order._id);
      setError("");

      const response = await runWithFreshToken((token) =>
        apiFetch(
          `/api/orders/admin/${encodeURIComponent(order._id)}/status`,
          {
            method: "PATCH",
            accessToken: token,
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              orderStatus: nextStatus,
            }),
          }
        )
      );

      await parseResponse<{ success: boolean }>(response);

      const updatedAt = new Date().toISOString();

      setOrders((current) =>
        current.map((item) =>
          item._id === order._id
            ? {
                ...item,
                orderStatus: nextStatus,
                updatedAt,
              }
            : item
        )
      );

      setSelectedOrder((current) =>
        current?._id === order._id
          ? {
              ...current,
              orderStatus: nextStatus,
              updatedAt,
            }
          : current
      );

      toast.success("Order status updated successfully.");
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Failed to update order status.";

      setError(message);

      if (
        message !== "Authentication required." &&
        message !== "Authentication failed."
      ) {
        toast.error(message);
      }
    } finally {
      setUpdatingId("");
    }
  };

  // Statistics.
  const totalOrders = orders.length;

  const pendingOrders = orders.filter(
    (order) => order.orderStatus === "pending"
  ).length;

  const confirmedOrders = orders.filter(
    (order) =>
      order.orderStatus === "confirmed" ||
      order.orderStatus === "processing"
  ).length;

  const deliveredOrders = orders.filter(
    (order) => order.orderStatus === "delivered"
  ).length;

  if (
    isPending ||
    isTokenLoading ||
    !session?.user ||
    !accessToken ||
    role !== "admin"
  ) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-green-600" />
          <p className="text-sm text-muted-foreground">
            Verifying admin access...
          </p>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-6">

        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
              Order Management
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Monitor customer orders, payments and delivery status.
            </p>
          </div>

          <button
            onClick={() => void fetchOrders(true)}
            disabled={loading || !!updatingId}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Orders"
            value={totalOrders}
            icon={<ShoppingBag size={24} />}
            iconClass="bg-blue-50 text-blue-600"
          />

          <StatCard
            title="Pending Orders"
            value={pendingOrders}
            icon={<Clock size={24} />}
            iconClass="bg-amber-50 text-amber-600"
          />

          <StatCard
            title="Confirmed / Processing"
            value={confirmedOrders}
            icon={<Package size={24} />}
            iconClass="bg-indigo-50 text-indigo-600"
          />

          <StatCard
            title="Delivered Orders"
            value={deliveredOrders}
            icon={<CheckCircle2 size={24} />}
            iconClass="bg-green-50 text-green-600"
          />
        </div>

        {/* Error */}
        {error && (
          <div className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={20} className="shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {/* Search and filters */}
        <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm lg:flex-row">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              placeholder="Search order number, customer or phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100"
            />
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
              <Filter
                size={16}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-9 pr-4 text-sm text-slate-700 outline-none focus:border-green-500 sm:min-w-44"
              >
                <option value="all">All Order Status</option>

                {ORDER_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {formatStatus(status)}
                  </option>
                ))}
              </select>
            </div>

            <select
              value={paymentFilter}
              onChange={(e) => setPaymentFilter(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-green-500"
            >
              <option value="all">All Payments</option>
              <option value="pending">Pending</option>
              <option value="paid">Paid</option>
              <option value="failed">Failed</option>
              <option value="refunded">Refunded</option>
            </select>
          </div>
        </div>

        {/* Orders Table */}
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-5 py-4">
            <h2 className="font-semibold text-slate-900">
              All Orders
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Showing {filteredOrders.length} of {totalOrders} orders
            </p>
          </div>

          {loading ? (
            <div className="flex min-h-64 items-center justify-center gap-3 text-slate-500">
              <Loader2 className="animate-spin" size={22} />
              Loading orders...
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="flex min-h-64 flex-col items-center justify-center px-4 text-center">
              <ShoppingBag size={42} className="text-slate-300" />

              <h3 className="mt-3 font-semibold text-slate-700">
                No orders found
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                Try changing your search or filters.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-250 text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-4 font-semibold">Order</th>
                    <th className="px-5 py-4 font-semibold">Customer</th>
                    <th className="px-5 py-4 font-semibold">Items</th>
                    <th className="px-5 py-4 font-semibold">Total</th>
                    <th className="px-5 py-4 font-semibold">Payment</th>
                    <th className="px-5 py-4 font-semibold">Order Status</th>
                    <th className="px-5 py-4 font-semibold">Date</th>
                    <th className="px-5 py-4 font-semibold">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredOrders.map((order) => (
                    <tr
                      key={order._id}
                      className="transition hover:bg-slate-50"
                    >
                      <td className="px-5 py-4">
                        <p className="font-semibold text-slate-800">
                          {order.orderNumber}
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                          #{order._id.slice(-6)}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-medium text-slate-800">
                          {order.shippingAddress?.fullName || "Customer"}
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                          {order.shippingAddress?.phone || "N/A"}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-semibold text-slate-700">
                          {order.items?.length || 0} products
                        </p>

                        <p className="mt-1 max-w-40 truncate text-xs text-slate-500">
                          {order.items
                            ?.map((item) => item.productName)
                            .join(", ")}
                        </p>
                      </td>

                      <td className="px-5 py-4 font-bold text-slate-800">
                        {formatCurrency(order.totalAmount)}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${PAYMENT_STYLES[order.paymentStatus]}`}
                        >
                          {formatStatus(order.paymentStatus)}
                        </span>

                        <p className="mt-1 text-xs uppercase text-slate-400">
                          {order.paymentMethod}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <select
                          value={order.orderStatus}
                          disabled={
                            updatingId === order._id ||
                            (order.paymentMethod === "stripe" &&
                              order.paymentStatus !== "paid")
                          }
                          onChange={(e) =>
                            handleStatusChange(
                              order,
                              e.target.value as OrderStatus
                            )
                          }
                          className={`max-w-44 rounded-full border-0 px-3 py-2 text-xs font-semibold outline-none disabled:cursor-not-allowed disabled:opacity-60 ${STATUS_STYLES[order.orderStatus]}`}
                        >
                          {ORDER_STATUSES.map((status) => (
                            <option key={status} value={status}>
                              {formatStatus(status)}
                            </option>
                          ))}
                        </select>

                        {updatingId === order._id && (
                          <Loader2
                            size={14}
                            className="mt-1 animate-spin text-slate-500"
                          />
                        )}
                      </td>

                      <td className="px-5 py-4 text-xs text-slate-500">
                        {order.createdAt
                          ? new Date(order.createdAt).toLocaleDateString()
                          : "N/A"}
                      </td>

                      <td className="px-5 py-4">
                        <button
                          onClick={() => setSelectedOrder(order)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-green-50 px-3 py-2 text-xs font-semibold text-green-700 transition hover:bg-green-100"
                        >
                          <Eye size={15} />
                          Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Order Details Modal */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-3 sm:p-6"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="order-details-title"
            className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-5 py-4">
              <div>
                <h2
                  id="order-details-title"
                  className="text-lg font-bold text-slate-900"
                >
                  Order Details
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  {selectedOrder.orderNumber}
                </p>
              </div>

              <button
                onClick={() => setSelectedOrder(null)}
                className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100"
                aria-label="Close order details"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-6 p-5">
              {/* Order summary */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="text-xs text-slate-500">
                    Order Status
                  </p>

                  <span
                    className={`mt-2 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${STATUS_STYLES[selectedOrder.orderStatus]}`}
                  >
                    {formatStatus(selectedOrder.orderStatus)}
                  </span>
                </div>

                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="text-xs text-slate-500">
                    Payment Status
                  </p>

                  <span
                    className={`mt-2 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${PAYMENT_STYLES[selectedOrder.paymentStatus]}`}
                  >
                    {formatStatus(selectedOrder.paymentStatus)}
                  </span>
                </div>

                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="text-xs text-slate-500">
                    Total Amount
                  </p>

                  <p className="mt-2 text-xl font-bold text-green-700">
                    {formatCurrency(selectedOrder.totalAmount)}
                  </p>
                </div>
              </div>

              {/* Customer and delivery */}
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <h3 className="mb-3 flex items-center gap-2 font-semibold text-slate-800">
                    <UserRound size={17} className="text-green-600" />
                    Customer Information
                  </h3>

                  <div className="space-y-2 rounded-xl border border-slate-200 p-4 text-sm">
                    <p className="font-semibold text-slate-800">
                      {selectedOrder.shippingAddress?.fullName || "N/A"}
                    </p>

                    <p className="text-slate-500">
                      {selectedOrder.shippingAddress?.phone || "N/A"}
                    </p>
                  </div>
                </div>

                <div>
                  <h3 className="mb-3 flex items-center gap-2 font-semibold text-slate-800">
                    <MapPin size={17} className="text-green-600" />
                    Delivery Address
                  </h3>

                  <div className="rounded-xl border border-slate-200 p-4 text-sm text-slate-600">
                    <p>
                      {selectedOrder.shippingAddress?.address || "N/A"}
                    </p>

                    <p>
                      {selectedOrder.shippingAddress?.city || "N/A"}
                    </p>

                    {selectedOrder.shippingAddress?.postalCode && (
                      <p>
                        Postal Code:{" "}
                        {selectedOrder.shippingAddress.postalCode}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Products */}
              <div>
                <h3 className="mb-3 flex items-center gap-2 font-semibold text-slate-800">
                  <Package size={17} className="text-green-600" />
                  Ordered Products
                </h3>

                <div className="overflow-hidden rounded-xl border border-slate-200">
                  {selectedOrder.items?.map((item, index) => (
                    <div
                      key={`${item.productId}-${index}`}
                      className="flex items-center gap-3 border-b border-slate-100 p-3 last:border-0"
                    >
                      {item.productImage ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={item.productImage}
                          alt={item.productName}
                          className="h-14 w-14 rounded-lg bg-slate-100 object-cover"
                        />
                      ) : (
                        <div className="flex h-14 w-14 items-center justify-center rounded-lg bg-slate-100 text-slate-400">
                          <Package size={22} />
                        </div>
                      )}

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-slate-800">
                          {item.productName}
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                          {formatCurrency(item.price)} × {item.quantity}
                        </p>
                      </div>

                      <p className="text-sm font-bold text-slate-800">
                        {formatCurrency(item.subtotal)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Payment summary */}
              <div>
                <h3 className="mb-3 flex items-center gap-2 font-semibold text-slate-800">
                  <CreditCard size={17} className="text-green-600" />
                  Payment Summary
                </h3>

                <div className="space-y-2 rounded-xl border border-slate-200 p-4 text-sm">
                  <SummaryRow
                    label="Subtotal"
                    value={formatCurrency(selectedOrder.subtotal)}
                  />

                  <SummaryRow
                    label="Discount"
                    value={`-${formatCurrency(selectedOrder.discount)}`}
                    valueClass="text-green-600"
                  />

                  <SummaryRow
                    label="Delivery Charge"
                    value={formatCurrency(selectedOrder.deliveryCharge)}
                  />

                  <div className="border-t border-slate-200 pt-3">
                    <SummaryRow
                      label="Total"
                      value={formatCurrency(selectedOrder.totalAmount)}
                      bold
                    />
                  </div>

                  <div className="flex justify-between border-t border-slate-100 pt-3">
                    <span className="text-slate-500">
                      Payment Method
                    </span>

                    <span className="font-semibold uppercase text-slate-700">
                      {selectedOrder.paymentMethod}
                    </span>
                  </div>
                </div>
              </div>

              {/* Order date */}
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <CalendarDays size={15} />

                Ordered on{" "}
                {selectedOrder.createdAt
                  ? new Date(selectedOrder.createdAt).toLocaleString()
                  : "N/A"}
              </div>

              {/* Update status */}
              <div className="border-t border-slate-200 pt-5">
                <label className="mb-2 block text-sm font-semibold text-slate-800">
                  Update Order Status
                </label>

                <select
                  value={selectedOrder.orderStatus}
                  disabled={
                    updatingId === selectedOrder._id ||
                    (selectedOrder.paymentMethod === "stripe" &&
                      selectedOrder.paymentStatus !== "paid")
                  }
                  onChange={(e) =>
                    handleStatusChange(
                      selectedOrder,
                      e.target.value as OrderStatus
                    )
                  }
                  className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-green-500 disabled:opacity-50"
                >
                  {ORDER_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {formatStatus(status)}
                    </option>
                  ))}
                </select>

                {selectedOrder.paymentMethod === "stripe" &&
                  selectedOrder.paymentStatus !== "paid" && (
                    <p className="mt-2 text-xs text-amber-600">
                      Complete Stripe payment before updating this order.
                    </p>
                  )}
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

// Statistics Card
function StatCard({
  title,
  value,
  icon,
  iconClass,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
  iconClass: string;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-500">{title}</p>

          <h2 className="mt-2 text-3xl font-bold text-slate-900">
            {value}
          </h2>
        </div>

        <div className={`rounded-lg p-3 ${iconClass}`}>
          {icon}
        </div>
      </div>
    </div>
  );
}

// Payment summary row
function SummaryRow({
  label,
  value,
  valueClass = "text-slate-800",
  bold = false,
}: {
  label: string;
  value: string;
  valueClass?: string;
  bold?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span
        className={
          bold
            ? "font-bold text-slate-900"
            : "text-slate-500"
        }
      >
        {label}
      </span>

      <span
        className={`${bold ? "text-base font-bold" : "font-medium"} ${valueClass}`}
      >
        {value}
      </span>
    </div>
  );
}
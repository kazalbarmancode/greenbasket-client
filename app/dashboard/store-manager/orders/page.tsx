
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

import {
  Search,
  RefreshCw,
  Package,
  Clock,
  Truck,
  CheckCircle2,
  Eye,
  X,
  Loader2,
  AlertCircle,
  MapPin,
  Phone,
  CalendarDays,
  CreditCard,
  ChevronRight,
} from "lucide-react";

import { useJwt } from "@/providers/JwtProvider";

import {
  getManagerOrders,
  updateManagerOrderStatus,
  type ManagerOrder,
} from "@/lib/order-api";

const STATUS_FLOW: Record<string, ManagerOrder["orderStatus"]> = {
  pending: "confirmed",
  confirmed: "processing",
  processing: "shipped",
  shipped: "out_for_delivery",
  out_for_delivery: "delivered",
};

const STATUS_LABELS: Record<string, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  processing: "Processing",
  shipped: "Shipped",
  out_for_delivery: "Out for Delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

const STATUS_STYLES: Record<string, string> = {
  pending: "bg-amber-100 text-amber-700",
  confirmed: "bg-blue-100 text-blue-700",
  processing: "bg-indigo-100 text-indigo-700",
  shipped: "bg-violet-100 text-violet-700",
  out_for_delivery: "bg-orange-100 text-orange-700",
  delivered: "bg-emerald-100 text-emerald-700",
  cancelled: "bg-red-100 text-red-700",
};

const formatPrice = (amount: number) =>
  new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(amount);

const formatDate = (date: string) =>
  new Date(date).toLocaleString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

const isUnauthorizedError = (error: unknown) => {
  if (!(error instanceof Error)) return false;

  return /401|unauthorized|access token|token expired|invalid token/i.test(
    error.message
  );
};

export default function StoreManagerOrdersPage() {
  const router = useRouter();

  const {
    accessToken,
    isTokenLoading,
    refreshAccessToken,
  } = useJwt();

  const [orders, setOrders] = useState<ManagerOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedOrder, setSelectedOrder] =
    useState<ManagerOrder | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  // Fetch orders with JWT and retry after token refresh.
  const fetchOrders = useCallback(
    async (token: string) => {
      try {
        return await getManagerOrders(token);
      } catch (err) {
        if (!isUnauthorizedError(err)) {
          throw err;
        }

        const newToken = await refreshAccessToken();

        if (!newToken) {
          throw new Error("Your session has expired. Please login again.");
        }

        return await getManagerOrders(newToken);
      }
    },
    [refreshAccessToken]
  );

  // Load manager orders.
  useEffect(() => {
    if (isTokenLoading) return;

    let cancelled = false;

    const loadOrders = async () => {
      if (!accessToken) {
        router.replace(
          `/sign-in?callbackURL=${encodeURIComponent(
            "/dashboard/store-manager/orders"
          )}`
        );
        return;
      }

      try {
        setError("");

        const data = await fetchOrders(accessToken);

        if (!cancelled) {
          setOrders(data);
        }
      } catch (err) {
        if (cancelled) return;

        const message =
          err instanceof Error ? err.message : "Failed to load orders.";

        setError(message);
        toast.error(message);

        if (isUnauthorizedError(err)) {
          router.replace(
            `/sign-in?callbackURL=${encodeURIComponent(
              "/dashboard/store-manager/orders"
            )}`
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void Promise.resolve().then(() => {
      if (!cancelled) {
        void loadOrders();
      }
    });

    return () => {
      cancelled = true;
    };
  }, [
    accessToken,
    isTokenLoading,
    refreshKey,
    fetchOrders,
    router,
  ]);

  // Search and filter.
  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const searchText = search.toLowerCase().trim();

      const matchesSearch =
        !searchText ||
        order.orderNumber.toLowerCase().includes(searchText) ||
        order.shippingAddress.fullName
          .toLowerCase()
          .includes(searchText) ||
        order.shippingAddress.phone.includes(searchText);

      const matchesStatus =
        statusFilter === "all" ||
        order.orderStatus === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [orders, search, statusFilter]);

  // Statistics.
  const stats = useMemo(
    () => [
      {
        title: "Total Orders",
        value: orders.length,
        icon: Package,
        color: "bg-blue-100 text-blue-600",
      },
      {
        title: "Pending",
        value: orders.filter((o) => o.orderStatus === "pending").length,
        icon: Clock,
        color: "bg-amber-100 text-amber-600",
      },
      {
        title: "Processing",
        value: orders.filter(
          (o) =>
            o.orderStatus === "processing" ||
            o.orderStatus === "confirmed"
        ).length,
        icon: Truck,
        color: "bg-violet-100 text-violet-600",
      },
      {
        title: "Delivered",
        value: orders.filter((o) => o.orderStatus === "delivered").length,
        icon: CheckCircle2,
        color: "bg-emerald-100 text-emerald-600",
      },
    ],
    [orders]
  );

  // Update order status.
  const handleStatusUpdate = useCallback(
    async (order: ManagerOrder) => {
      const nextStatus = STATUS_FLOW[order.orderStatus];

      if (!nextStatus) return;

      if (
        order.paymentMethod === "stripe" &&
        order.paymentStatus !== "paid"
      ) {
        toast.error("This Stripe order has not been paid yet.");
        return;
      }

      if (!accessToken) {
        toast.error("Please login to continue.");

        router.replace(
          `/sign-in?callbackURL=${encodeURIComponent(
            "/dashboard/store-manager/orders"
          )}`
        );

        return;
      }

      try {
        setUpdatingId(order._id);
        setError("");

        try {
          await updateManagerOrderStatus(
            order._id,
            nextStatus,
            accessToken
          );
        } catch (err) {
          if (!isUnauthorizedError(err)) {
            throw err;
          }

          const newToken = await refreshAccessToken();

          if (!newToken) {
            throw new Error(
              "Your session has expired. Please login again."
            );
          }

          await updateManagerOrderStatus(
            order._id,
            nextStatus,
            newToken
          );
        }

        setOrders((previous) =>
          previous.map((item) =>
            item._id === order._id
              ? { ...item, orderStatus: nextStatus }
              : item
          )
        );

        setSelectedOrder((previous) =>
          previous?._id === order._id
            ? { ...previous, orderStatus: nextStatus }
            : previous
        );

        toast.success(
          `Order ${order.orderNumber} updated to ${STATUS_LABELS[nextStatus]}.`
        );
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : "Failed to update order status.";

        setError(message);
        toast.error(message);

        if (isUnauthorizedError(err)) {
          router.replace(
            `/sign-in?callbackURL=${encodeURIComponent(
              "/dashboard/store-manager/orders"
            )}`
          );
        }
      } finally {
        setUpdatingId(null);
      }
    },
    [accessToken, refreshAccessToken, router]
  );

  // Refresh orders.
  const handleRefresh = () => {
    setLoading(true);
    setError("");
    setRefreshKey((previous) => previous + 1);
  };

  if (isTokenLoading || loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <Loader2 className="mx-auto h-9 w-9 animate-spin text-emerald-600" />
          <p className="mt-3 text-sm text-muted-foreground">
            Loading your orders...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-10">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Orders Management
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage and track orders from your store.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium transition hover:bg-muted disabled:opacity-50"
        >
          <RefreshCw className="h-4 w-4" />
          Refresh Orders
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
          <div className="flex-1">{error}</div>
          <button
            type="button"
            onClick={() => setError("")}
            aria-label="Dismiss error"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="rounded-xl border bg-card p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-muted-foreground">
                  {stat.title}
                </p>
                <div className={`rounded-lg p-2.5 ${stat.color}`}>
                  <Icon className="h-5 w-5" />
                </div>
              </div>

              <p className="mt-3 text-3xl font-bold tabular-nums">
                {stat.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Filters */}
      <div className="rounded-xl border bg-card p-4 shadow-sm">
        <div className="flex flex-col gap-3 md:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search order number, customer or phone..."
              className="h-11 w-full rounded-lg border bg-background pl-10 pr-4 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-11 rounded-lg border bg-background px-4 text-sm outline-none focus:border-emerald-500"
          >
            <option value="all">All Statuses</option>
            {Object.entries(STATUS_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>

        <p className="mt-3 text-xs text-muted-foreground">
          Showing {filteredOrders.length} of {orders.length} orders
        </p>
      </div>

      {/* Orders */}
      <div className="overflow-hidden rounded-xl border bg-card shadow-sm">
        <div className="flex items-center justify-between border-b p-5">
          <div>
            <h2 className="font-semibold">All Store Orders</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              View order details and update delivery progress.
            </p>
          </div>
          <Package className="h-5 w-5 text-muted-foreground" />
        </div>

        {filteredOrders.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <Package className="mx-auto h-12 w-12 text-muted-foreground/40" />
            <h3 className="mt-4 font-semibold">No orders found</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              {orders.length === 0
                ? "Your store has not received any orders yet."
                : "Try changing your search or status filter."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-212.5 text-left text-sm">
              <thead className="bg-muted/50 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-5 py-4 font-medium">Order</th>
                  <th className="px-5 py-4 font-medium">Customer</th>
                  <th className="px-5 py-4 font-medium">Date</th>
                  <th className="px-5 py-4 font-medium">Total</th>
                  <th className="px-5 py-4 font-medium">Payment</th>
                  <th className="px-5 py-4 font-medium">Status</th>
                  <th className="px-5 py-4 text-right font-medium">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y">
                {filteredOrders.map((order) => {
                  const nextStatus = STATUS_FLOW[order.orderStatus];
                  const isUpdating = updatingId === order._id;
                  const unpaidStripe =
                    order.paymentMethod === "stripe" &&
                    order.paymentStatus !== "paid";

                  return (
                    <tr
                      key={order._id}
                      className="transition hover:bg-muted/30"
                    >
                      <td className="px-5 py-4">
                        <p className="font-semibold">{order.orderNumber}</p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {order.items.length} product(s)
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-medium">
                          {order.shippingAddress.fullName}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {order.shippingAddress.phone}
                        </p>
                      </td>

                      <td className="px-5 py-4 whitespace-nowrap text-muted-foreground">
                        {new Date(order.createdAt).toLocaleDateString("en-BD")}
                      </td>

                      <td className="px-5 py-4 font-semibold whitespace-nowrap">
                        {formatPrice(order.totalAmount)}
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-medium uppercase">
                          {order.paymentMethod}
                        </p>
                        <p className="mt-1 text-xs capitalize text-muted-foreground">
                          {order.paymentStatus}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS_STYLES[order.orderStatus]}`}
                        >
                          {STATUS_LABELS[order.orderStatus]}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedOrder(order)}
                            className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium hover:bg-muted"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            View
                          </button>

                          {nextStatus && (
                            <button
                              type="button"
                              disabled={isUpdating || unpaidStripe}
                              onClick={() => void handleStatusUpdate(order)}
                              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                              title={
                                unpaidStripe
                                  ? "Stripe payment is not completed"
                                  : `Move to ${STATUS_LABELS[nextStatus]}`
                              }
                            >
                              {isUpdating ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <ChevronRight className="h-3.5 w-3.5" />
                              )}
                              {isUpdating
                                ? "Updating"
                                : STATUS_LABELS[nextStatus]}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Order Details Modal */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-6"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              setSelectedOrder(null);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="order-details-title"
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-background shadow-2xl"
          >
            <div className="sticky top-0 flex items-center justify-between border-b bg-background p-5">
              <div>
                <h2 id="order-details-title" className="text-lg font-bold">
                  Order Details
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {selectedOrder.orderNumber}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="rounded-lg p-2 hover:bg-muted"
                aria-label="Close order details"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-6 p-5">
              {/* Status and date */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold ${STATUS_STYLES[selectedOrder.orderStatus]}`}
                >
                  {STATUS_LABELS[selectedOrder.orderStatus]}
                </span>

                <span className="flex items-center gap-2 text-xs text-muted-foreground">
                  <CalendarDays className="h-4 w-4" />
                  {formatDate(selectedOrder.createdAt)}
                </span>
              </div>

              {/* Customer */}
              <section className="rounded-xl border p-4">
                <h3 className="mb-3 font-semibold">Customer Information</h3>

                <div className="space-y-3 text-sm">
                  <p className="font-medium">
                    {selectedOrder.shippingAddress.fullName}
                  </p>

                  <p className="flex items-start gap-2 text-muted-foreground">
                    <Phone className="mt-0.5 h-4 w-4 shrink-0" />
                    {selectedOrder.shippingAddress.phone}
                  </p>

                  <p className="flex items-start gap-2 text-muted-foreground">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>
                      {selectedOrder.shippingAddress.address},{" "}
                      {selectedOrder.shippingAddress.city}
                      {selectedOrder.shippingAddress.postalCode
                        ? `, ${selectedOrder.shippingAddress.postalCode}`
                        : ""}
                    </span>
                  </p>
                </div>
              </section>

              {/* Products */}
              <section>
                <h3 className="mb-3 font-semibold">Ordered Products</h3>

                <div className="space-y-3">
                  {selectedOrder.items.map((item, index) => (
                    <div
                      key={`${item.productId}-${index}`}
                      className="flex items-center justify-between gap-3 rounded-xl border p-3"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">
                          {item.productName}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {item.quantity} × {formatPrice(item.price)}
                        </p>
                      </div>

                      <p className="shrink-0 text-sm font-semibold">
                        {formatPrice(item.subtotal)}
                      </p>
                    </div>
                  ))}
                </div>
              </section>

              {/* Payment summary */}
              <section className="rounded-xl border p-4">
                <h3 className="mb-3 flex items-center gap-2 font-semibold">
                  <CreditCard className="h-4 w-4" />
                  Payment Summary
                </h3>

                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span>{formatPrice(selectedOrder.subtotal)}</span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Discount</span>
                    <span className="text-emerald-600">
                      -{formatPrice(selectedOrder.discount)}
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-muted-foreground">
                      Delivery Charge
                    </span>
                    <span>{formatPrice(selectedOrder.deliveryCharge)}</span>
                  </div>

                  <div className="flex justify-between border-t pt-3 text-base font-bold">
                    <span>Total</span>
                    <span>{formatPrice(selectedOrder.totalAmount)}</span>
                  </div>

                  <div className="flex justify-between pt-2 text-xs">
                    <span className="text-muted-foreground">
                      Payment Method
                    </span>
                    <span className="font-medium uppercase">
                      {selectedOrder.paymentMethod}
                    </span>
                  </div>

                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">
                      Payment Status
                    </span>
                    <span className="font-medium capitalize">
                      {selectedOrder.paymentStatus}
                    </span>
                  </div>
                </div>
              </section>

              {/* Update status */}
              {STATUS_FLOW[selectedOrder.orderStatus] && (
                <button
                  type="button"
                  disabled={
                    updatingId === selectedOrder._id ||
                    (selectedOrder.paymentMethod === "stripe" &&
                      selectedOrder.paymentStatus !== "paid")
                  }
                  onClick={() => void handleStatusUpdate(selectedOrder)}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {updatingId === selectedOrder._id ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <ChevronRight className="h-4 w-4" />
                  )}

                  Update to{" "}
                  {STATUS_LABELS[STATUS_FLOW[selectedOrder.orderStatus]]}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

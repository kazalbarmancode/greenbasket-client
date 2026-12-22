
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

import {
  Truck,
  Package,
  CheckCircle2,
  Clock,
  Search,
  RefreshCw,
  Loader2,
  MapPin,
  ArrowRight,
  CalendarDays,
} from "lucide-react";

import {
  getManagerOrders,
  updateManagerOrderStatus,
  type ManagerOrder,
} from "@/lib/order-api";

import { useJwt } from "@/providers/JwtProvider";
import { redirectToSignIn } from "@/lib/auth-redirect";

type DeliveryStatus = ManagerOrder["orderStatus"];

const nextStatus: Partial<Record<DeliveryStatus, DeliveryStatus>> = {
  confirmed: "processing",
  processing: "shipped",
  shipped: "out_for_delivery",
  out_for_delivery: "delivered",
};

const nextStatusLabel: Partial<Record<DeliveryStatus, string>> = {
  confirmed: "Start Processing",
  processing: "Mark as Shipped",
  shipped: "Out for Delivery",
  out_for_delivery: "Mark as Delivered",
};

const statusStyles: Record<string, string> = {
  pending: "bg-amber-100 text-amber-700",
  confirmed: "bg-blue-100 text-blue-700",
  processing: "bg-indigo-100 text-indigo-700",
  shipped: "bg-purple-100 text-purple-700",
  out_for_delivery: "bg-cyan-100 text-cyan-700",
  delivered: "bg-emerald-100 text-emerald-700",
  cancelled: "bg-red-100 text-red-700",
};

const formatDate = (date: string | Date) => {
  return new Date(date).toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(amount || 0);
};

function StatCard({
  title,
  value,
  icon: Icon,
  color,
}: {
  title: string;
  value: number;
  icon: React.ElementType;
  color: string;
}) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-gray-500">{title}</p>

        <div className={`rounded-xl p-3 ${color}`}>
          <Icon size={21} />
        </div>
      </div>

      <h3 className="mt-4 text-2xl font-bold text-gray-900">
        {value}
      </h3>
    </div>
  );
}

export default function StoreManagerDeliveryPage() {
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
  const [filter, setFilter] = useState("all");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
const redirectToLogin = useCallback(() => {
  redirectToSignIn(
    router,
    "/dashboard/store-manager/delivery"
  );
}, [router]);

  // JWT request with refresh and retry
  const runWithFreshToken = useCallback(
    async <T,>(request: (token: string) => Promise<T>): Promise<T> => {
      let token = accessToken;

      if (!token) {
        token = await refreshAccessToken();
      }

      if (!token) {
        redirectToLogin();
        throw new Error("Your session has expired. Please login again.");
      }

      try {
        return await request(token);
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "";

        const isUnauthorized =
          /401|unauthorized|access token|token expired|invalid token/i.test(
            message
          );

        if (!isUnauthorized) {
          throw err;
        }

        const newToken = await refreshAccessToken();

        if (!newToken) {
          redirectToLogin();

          throw new Error(
            "Your session has expired. Please login again."
          );
        }

        return await request(newToken);
      }
    },
    [accessToken, refreshAccessToken, redirectToLogin]
  );

  // Load manager orders
  const loadOrders = useCallback(async () => {
    try {
      setError("");

      const data = await runWithFreshToken((token) =>
        getManagerOrders(token)
      );

      setOrders(data);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Failed to load delivery orders.";

      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, [runWithFreshToken]);

// Initial load and refresh
useEffect(() => {
  if (isTokenLoading) return;

  if (!accessToken) {
    redirectToLogin();
    return;
  }

  let cancelled = false;

  const fetchOrders = async () => {
    if (cancelled) return;

    await loadOrders();
  };

  void fetchOrders();

  return () => {
    cancelled = true;
  };
}, [
  accessToken,
  isTokenLoading,
  loadOrders,
  refreshKey,
  redirectToLogin,
]);


  // Manual refresh
  const handleRefresh = () => {
    if (loading) return;

    setLoading(true);
    setError("");
    setRefreshKey((previous) => previous + 1);
  };

  // Update delivery status
  const handleStatusUpdate = async (
    orderId: string,
    status: DeliveryStatus
  ) => {
    if (updatingId) return;

    try {
      setUpdatingId(orderId);
      setError("");

      await runWithFreshToken((token) =>
        updateManagerOrderStatus(orderId, status, token)
      );

      toast.success("Delivery status updated successfully.");

      await loadOrders();
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Failed to update delivery status.";

      setError(message);
      toast.error(message);
    } finally {
      setUpdatingId(null);
    }
  };

  // Exclude cancelled orders
  const deliveryOrders = useMemo(() => {
    return orders.filter(
      (order) => order.orderStatus !== "cancelled"
    );
  }, [orders]);

  // Search and filter
  const filteredOrders = useMemo(() => {
    const searchTerm = search.trim().toLowerCase();

    return deliveryOrders.filter((order) => {
      const matchesSearch =
        order.orderNumber.toLowerCase().includes(searchTerm) ||
        order.shippingAddress.fullName.toLowerCase().includes(searchTerm) ||
        order.shippingAddress.phone.includes(searchTerm);

      const matchesFilter =
        filter === "all" || order.orderStatus === filter;

      return matchesSearch && matchesFilter;
    });
  }, [deliveryOrders, search, filter]);

  const readyToShip = deliveryOrders.filter(
    (order) =>
      order.orderStatus === "confirmed" ||
      order.orderStatus === "processing"
  ).length;

  const outForDelivery = deliveryOrders.filter(
    (order) =>
      order.orderStatus === "shipped" ||
      order.orderStatus === "out_for_delivery"
  ).length;

  const delivered = deliveryOrders.filter(
    (order) => order.orderStatus === "delivered"
  ).length;

  if (loading || isTokenLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <Loader2
            size={36}
            className="mx-auto animate-spin text-emerald-600"
          />

          <p className="mt-3 text-sm text-gray-500">
            Loading delivery orders...
          </p>
        </div>
      </div>
    );
  }

  if (error && orders.length === 0) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center p-5">
        <div className="max-w-md rounded-2xl border border-red-200 bg-white p-8 text-center">
          <Truck className="mx-auto text-red-500" size={38} />

          <h2 className="mt-4 text-lg font-bold text-gray-900">
            Unable to load deliveries
          </h2>

          <p className="mt-2 text-sm text-gray-500">{error}</p>

          <button
            onClick={handleRefresh}
            disabled={loading}
            className="mt-5 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-7 pb-10">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Link
              href="/dashboard/store-manager"
              className="hover:text-emerald-600"
            >
              Dashboard
            </Link>

            <span>/</span>

            <span className="text-gray-900">Delivery</span>
          </div>

          <h1 className="mt-3 text-2xl font-bold text-gray-900 sm:text-3xl">
            Delivery Management
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Manage your store orders and delivery progress.
          </p>
        </div>

        <button
          onClick={handleRefresh}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 shadow-sm hover:bg-gray-50 disabled:opacity-60"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Deliveries"
          value={deliveryOrders.length}
          icon={Package}
          color="bg-blue-100 text-blue-600"
        />

        <StatCard
          title="Ready to Ship"
          value={readyToShip}
          icon={Clock}
          color="bg-amber-100 text-amber-600"
        />

        <StatCard
          title="In Delivery"
          value={outForDelivery}
          icon={Truck}
          color="bg-purple-100 text-purple-600"
        />

        <StatCard
          title="Delivered"
          value={delivered}
          icon={CheckCircle2}
          color="bg-emerald-100 text-emerald-600"
        />
      </div>

      {/* Delivery Progress */}
      <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
        <h2 className="font-bold text-gray-900">
          Delivery Progress
        </h2>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-4">
          {[
            {
              label: "Confirmed",
              count: deliveryOrders.filter(
                (order) => order.orderStatus === "confirmed"
              ).length,
            },
            {
              label: "Processing",
              count: deliveryOrders.filter(
                (order) => order.orderStatus === "processing"
              ).length,
            },
            {
              label: "Shipped",
              count: deliveryOrders.filter(
                (order) => order.orderStatus === "shipped"
              ).length,
            },
            {
              label: "Out for Delivery",
              count: deliveryOrders.filter(
                (order) => order.orderStatus === "out_for_delivery"
              ).length,
            },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-xl bg-gray-50 p-4"
            >
              <p className="text-sm text-gray-500">{item.label}</p>

              <p className="mt-2 text-2xl font-bold text-gray-900">
                {item.count}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Orders */}
      <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
        <div className="border-b border-gray-100 p-5">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                Delivery Orders
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Search orders and update their delivery status.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search order, customer or phone..."
                  className="w-full rounded-xl border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-emerald-500 sm:w-64"
                />
              </div>

              <select
                value={filter}
                onChange={(event) => setFilter(event.target.value)}
                className="rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-emerald-500"
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="processing">Processing</option>
                <option value="shipped">Shipped</option>
                <option value="out_for_delivery">Out for Delivery</option>
                <option value="delivered">Delivered</option>
              </select>
            </div>
          </div>
        </div>

        {filteredOrders.length === 0 ? (
          <div className="p-12 text-center">
            <Truck className="mx-auto text-gray-300" size={42} />

            <h3 className="mt-3 font-semibold text-gray-800">
              No delivery orders found
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              Try changing your search or status filter.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-262.5 text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-5 py-4 font-semibold">Order</th>
                  <th className="px-5 py-4 font-semibold">Customer</th>
                  <th className="px-5 py-4 font-semibold">Address</th>
                  <th className="px-5 py-4 font-semibold">Date</th>
                  <th className="px-5 py-4 font-semibold">Amount</th>
                  <th className="px-5 py-4 font-semibold">Status</th>
                  <th className="px-5 py-4 font-semibold">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredOrders.map((order) => {
                  const next = nextStatus[order.orderStatus];
                  const isUpdating = updatingId === order._id;

                  return (
                    <tr
                      key={order._id}
                      className="transition hover:bg-gray-50"
                    >
                      <td className="px-5 py-4">
                        <p className="font-semibold text-gray-900">
                          {order.orderNumber}
                        </p>

                        <p className="mt-1 text-xs text-gray-400">
                          {order.items.length} item(s)
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-medium text-gray-800">
                          {order.shippingAddress.fullName}
                        </p>

                        <p className="mt-1 text-xs text-gray-500">
                          {order.shippingAddress.phone}
                        </p>
                      </td>

                      <td className="max-w-55 px-5 py-4">
                        <div className="flex items-start gap-1.5 text-gray-600">
                          <MapPin
                            size={15}
                            className="mt-0.5 shrink-0 text-emerald-600"
                          />

                          <span className="line-clamp-2">
                            {order.shippingAddress.address},{" "}
                            {order.shippingAddress.city}
                          </span>
                        </div>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-gray-500">
                        <span className="inline-flex items-center gap-1.5">
                          <CalendarDays size={14} />
                          {formatDate(order.createdAt)}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 font-semibold text-gray-900">
                        {formatCurrency(order.totalAmount)}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                            statusStyles[order.orderStatus] ||
                            "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {order.orderStatus.replaceAll("_", " ")}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        {next ? (
                          <button
                            onClick={() =>
                              handleStatusUpdate(order._id, next)
                            }
                            disabled={isUpdating || updatingId !== null}
                            className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            {isUpdating ? (
                              <Loader2
                                size={14}
                                className="animate-spin"
                              />
                            ) : (
                              <ArrowRight size={14} />
                            )}

                            {nextStatusLabel[order.orderStatus]}
                          </button>
                        ) : (
                          <span className="text-xs font-medium text-gray-400">
                            {order.orderStatus === "delivered"
                              ? "Completed"
                              : order.orderStatus === "pending"
                                ? "Awaiting confirmation"
                                : "No action"}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

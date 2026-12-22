
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import toast from "react-hot-toast";

import { useJwt } from "@/providers/JwtProvider";
import { apiFetch } from "@/lib/api-fetch";

import {
  Package,
  ShoppingBag,
  Loader2,
  AlertCircle,
  RefreshCw,
  ArrowRight,
  CalendarDays,
  MapPin,
  Truck,
  CheckCircle2,
  Clock,
  XCircle,
} from "lucide-react";

interface OrderItem {
  productId: string;
  productName: string;
  productImage: string;
  quantity: number;
  price: number;
  subtotal: number;
}

interface Order {
  _id: string;
  orderNumber: string;
  items: OrderItem[];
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

type FilterType =
  | "all"
  | "pending"
  | "processing"
  | "delivered"
  | "cancelled";

const filters: { label: string; value: FilterType }[] = [
  { label: "All Orders", value: "all" },
  { label: "Pending", value: "pending" },
  { label: "Processing", value: "processing" },
  { label: "Delivered", value: "delivered" },
  { label: "Cancelled", value: "cancelled" },
];

const getStatusStyle = (status: string) => {
  switch (status) {
    case "confirmed":
      return "bg-blue-50 text-blue-700 border-blue-200";
    case "processing":
      return "bg-indigo-50 text-indigo-700 border-indigo-200";
    case "shipped":
    case "out_for_delivery":
      return "bg-purple-50 text-purple-700 border-purple-200";
    case "delivered":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "cancelled":
      return "bg-red-50 text-red-700 border-red-200";
    default:
      return "bg-amber-50 text-amber-700 border-amber-200";
  }
};

const getStatusIcon = (status: string) => {
  switch (status) {
    case "delivered":
      return <CheckCircle2 size={15} />;
    case "cancelled":
      return <XCircle size={15} />;
    case "shipped":
    case "out_for_delivery":
      return <Truck size={15} />;
    case "confirmed":
    case "processing":
      return <Package size={15} />;
    default:
      return <Clock size={15} />;
  }
};

const formatStatus = (status: string) =>
  status
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

export default function CustomerMyOrdersPage() {
  const router = useRouter();
  const { accessToken, isTokenLoading } = useJwt();

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeFilter, setActiveFilter] =
    useState<FilterType>("all");

  // Prevent duplicate verification in React Strict Mode.
  const verificationRef = useRef<{
    sessionId: string;
    promise: Promise<void>;
  } | null>(null);

  // Fetch customer orders
  const fetchOrders = useCallback(
    async (signal?: AbortSignal, showToast = false) => {
      if (!accessToken) return;

      let toastId: string | undefined;

      try {
        if (showToast) {
          toastId = toast.loading("Refreshing your orders...");
        }

        const response = await apiFetch("/api/orders/my-orders", {
          method: "GET",
          accessToken,
          cache: "no-store",
          signal,
        });

        const result = await response.json();

        if (response.status === 401) {
          toast.error(
            "Your session has expired. Please login again."
          );

          router.replace(
            `/signIn?callbackURL=${encodeURIComponent(
              "/dashboard/customer/my-orders"
            )}`
          );
          return;
        }

        if (response.status === 403) {
          throw new Error(
            result.message ||
              "You do not have permission to view these orders."
          );
        }

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Failed to load your orders."
          );
        }

        setOrders(
          Array.isArray(result.data) ? result.data : []
        );

        setError("");

        if (showToast) {
          toast.success("Orders refreshed successfully.");
        }
      } catch (err) {
        if (
          err instanceof Error &&
          err.name === "AbortError"
        ) {
          return;
        }

        const message =
          err instanceof Error
            ? err.message
            : "Something went wrong.";

        setError(message);
        toast.error(message);
      } finally {
        if (toastId) {
          toast.dismiss(toastId);
        }

        if (!signal?.aborted) {
          setLoading(false);
        }
      }
    },
    [accessToken, router]
  );

  // Verify Stripe payment after returning from Checkout.
  const verifyPaymentFromUrl = useCallback(
    async (sessionId: string) => {
      if (!accessToken) return;

      try {
        const response = await apiFetch(
          "/api/orders/verify-payment",
          {
            method: "POST",
            accessToken,
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              sessionId,
            }),
          }
        );

        const result = await response.json();

        if (response.status === 401) {
          toast.error(
            "Your session has expired. Please login again."
          );

          router.replace(
            `/signIn?callbackURL=${encodeURIComponent(
              "/dashboard/customer/my-orders"
            )}`
          );
          return;
        }

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Payment verification failed."
          );
        }

        if (result.data?.paymentStatus === "paid") {
          toast.success("Stripe payment verified successfully!");
        } else {
          toast(
            "Payment is not confirmed yet. Your orders will update after payment confirmation.",
            { icon: "⏳", duration: 5000 }
          );
        }
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : "Payment verification failed.";

        toast.error(message);
      } finally {
        // Remove payment parameters to avoid verification on refresh.
        const url = new URL(window.location.href);

        url.searchParams.delete("payment");
        url.searchParams.delete("session_id");

        window.history.replaceState(
          {},
          "",
          `${url.pathname}${url.search}${url.hash}`
        );
      }
    },
    [accessToken, router]
  );

  // Initial load and Stripe return handling
  useEffect(() => {
    if (isTokenLoading) return;

    if (!accessToken) {
      router.replace(
        `/signIn?callbackURL=${encodeURIComponent(
          "/dashboard/customer/my-orders"
        )}`
      );
      return;
    }

    const controller = new AbortController();

    const loadOrders = async () => {
      setLoading(true);
      setError("");

      const params = new URLSearchParams(
        window.location.search
      );

      const payment = params.get("payment");
      const sessionId = params.get("session_id");

      if (payment === "success" && sessionId) {
        let verificationPromise: Promise<void>;

        if (
          verificationRef.current?.sessionId === sessionId
        ) {
          verificationPromise =
            verificationRef.current.promise;
        } else {
          verificationPromise = verifyPaymentFromUrl(sessionId);

          verificationRef.current = {
            sessionId,
            promise: verificationPromise,
          };
        }

        await verificationPromise;
      } else if (payment === "cancelled") {
        toast("Stripe checkout was cancelled.", {
          icon: "ℹ️",
        });

        window.history.replaceState(
          {},
          "",
          window.location.pathname
        );
      }

      if (!controller.signal.aborted) {
        await fetchOrders(controller.signal);
      }
    };

    void loadOrders();

    return () => {
      controller.abort();
    };
  }, [
    accessToken,
    isTokenLoading,
    router,
    fetchOrders,
    verifyPaymentFromUrl,
  ]);

  const handleRefresh = () => {
    void fetchOrders(undefined, true);
  };

  const filteredOrders =
    activeFilter === "all"
      ? orders
      : activeFilter === "processing"
        ? orders.filter((order) =>
            [
              "confirmed",
              "processing",
              "shipped",
              "out_for_delivery",
            ].includes(order.orderStatus)
          )
        : orders.filter(
            (order) => order.orderStatus === activeFilter
          );

  const totalSpent = orders
    .filter(
      (order) =>
        order.paymentStatus === "paid" ||
        order.paymentMethod === "cod"
    )
    .reduce(
      (sum, order) => sum + order.totalAmount,
      0
    );

  const pendingCount = orders.filter(
    (order) => order.orderStatus === "pending"
  ).length;

  const deliveredCount = orders.filter(
    (order) => order.orderStatus === "delivered"
  ).length;

  if (isTokenLoading || loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <Loader2
            size={38}
            className="mx-auto animate-spin text-emerald-600"
          />
          <p className="mt-4 text-sm font-medium text-slate-500">
            Loading your orders...
          </p>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

        {/* Header */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-medium text-emerald-600">
              <Package size={17} />
              Customer Dashboard
            </div>

            <h1 className="text-3xl font-extrabold text-slate-900">
              My Orders
            </h1>

            <p className="mt-2 text-slate-500">
              Track and manage all your grocery orders.
            </p>
          </div>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-emerald-500 hover:text-emerald-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw size={17} />
            Refresh Orders
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3 text-red-700">
              <AlertCircle size={21} />
              <p className="text-sm font-medium">{error}</p>
            </div>

            <button
              type="button"
              onClick={handleRefresh}
              className="text-sm font-bold text-red-700 hover:underline"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Statistics */}
        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">
                Total Orders
              </p>
              <div className="rounded-xl bg-blue-50 p-3">
                <ShoppingBag className="text-blue-600" size={22} />
              </div>
            </div>
            <h2 className="mt-4 text-3xl font-extrabold text-slate-900">
              {orders.length}
            </h2>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">
                Pending Orders
              </p>
              <div className="rounded-xl bg-amber-50 p-3">
                <Clock className="text-amber-600" size={22} />
              </div>
            </div>
            <h2 className="mt-4 text-3xl font-extrabold text-slate-900">
              {pendingCount}
            </h2>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">
                Delivered Orders
              </p>
              <div className="rounded-xl bg-emerald-50 p-3">
                <CheckCircle2 className="text-emerald-600" size={22} />
              </div>
            </div>
            <h2 className="mt-4 text-3xl font-extrabold text-slate-900">
              {deliveredCount}
            </h2>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">
                Paid / COD Order Value
              </p>
              <div className="rounded-xl bg-purple-50 p-3">
                <Package className="text-purple-600" size={22} />
              </div>
            </div>
            <h2 className="mt-4 text-2xl font-extrabold text-slate-900">
              ৳{totalSpent.toFixed(2)}
            </h2>
          </div>
        </div>

        {/* Filters */}
        <div className="mb-6 overflow-x-auto">
          <div className="flex min-w-max gap-2">
            {filters.map((filter) => (
              <button
                key={filter.value}
                type="button"
                onClick={() => setActiveFilter(filter.value)}
                className={`rounded-xl px-5 py-3 text-sm font-semibold transition ${
                  activeFilter === filter.value
                    ? "bg-emerald-600 text-white shadow-sm"
                    : "border border-slate-200 bg-white text-slate-600 hover:border-emerald-500 hover:text-emerald-600"
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>
        </div>

        {/* Orders */}
        {filteredOrders.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50">
              <ShoppingBag
                size={38}
                className="text-emerald-600"
              />
            </div>

            <h2 className="mt-6 text-2xl font-bold text-slate-900">
              {orders.length === 0
                ? "No Orders Yet"
                : "No Orders Found"}
            </h2>

            <p className="mx-auto mt-3 max-w-md text-slate-500">
              {orders.length === 0
                ? "You haven't placed any orders yet. Start shopping and your orders will appear here."
                : "There are no orders matching this status."}
            </p>

            {orders.length === 0 && (
              <Link
                href="/shop"
                className="mt-7 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-7 py-3 font-bold text-white transition hover:bg-emerald-700"
              >
                <ShoppingBag size={19} />
                Start Shopping
              </Link>
            )}
          </div>
        ) : (
          <div className="space-y-5">
            {filteredOrders.map((order) => (
              <article
                key={order._id || order.orderNumber}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
              >
                {/* Order Header */}
                <div className="flex flex-col justify-between gap-4 border-b border-slate-100 bg-slate-50/70 p-5 sm:flex-row sm:items-center">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                      Order Number
                    </p>
                    <h3 className="mt-1 font-bold text-slate-900">
                      {order.orderNumber}
                    </h3>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold ${getStatusStyle(
                        order.orderStatus
                      )}`}
                    >
                      {getStatusIcon(order.orderStatus)}
                      {formatStatus(order.orderStatus)}
                    </span>

                    <span className="text-xs text-slate-500">
                      <CalendarDays
                        size={14}
                        className="mr-1 inline"
                      />
                      {formatDate(order.createdAt)}
                    </span>
                  </div>
                </div>

                {/* Order Content */}
                <div className="p-5">
                  <div className="space-y-4">
                    {order.items.map((item, index) => (
                      <div
                        key={`${item.productId}-${index}`}
                        className="flex items-center gap-4"
                      >
                        <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                          <Image
                            src={item.productImage}
                            alt={item.productName}
                            fill
                            sizes="64px"
                            unoptimized
                            className="object-cover"
                          />
                        </div>

                        <div className="min-w-0 flex-1">
                          <h4 className="line-clamp-1 font-semibold text-slate-800">
                            {item.productName}
                          </h4>
                          <p className="mt-1 text-sm text-slate-500">
                            Qty: {item.quantity} × ৳
                            {item.price.toFixed(2)}
                          </p>
                        </div>

                        <p className="shrink-0 text-sm font-bold text-slate-900">
                          ৳{item.subtotal.toFixed(2)}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Order Footer */}
                  <div className="mt-6 flex flex-col justify-between gap-5 border-t border-slate-100 pt-5 sm:flex-row sm:items-end">
                    <div className="space-y-2">
                      <p className="flex items-center gap-2 text-sm text-slate-500">
                        <MapPin size={15} />
                        {order.shippingAddress.city}
                      </p>

                      <p className="text-sm text-slate-500">
                        Payment:{" "}
                        <span className="font-semibold text-slate-700">
                          {order.paymentMethod === "cod"
                            ? "Cash on Delivery"
                            : "Stripe"}
                        </span>
                      </p>

                      <p className="text-sm text-slate-500">
                        Payment Status:{" "}
                        <span
                          className={`font-semibold capitalize ${
                            order.paymentStatus === "paid"
                              ? "text-emerald-600"
                              : order.paymentStatus === "failed"
                                ? "text-red-600"
                                : "text-amber-600"
                          }`}
                        >
                          {order.paymentStatus}
                        </span>
                      </p>
                    </div>

                    <div className="flex flex-col gap-3 sm:items-end">
                      <div className="text-right">
                        <p className="text-xs text-slate-500">
                          Total Amount
                        </p>
                        <p className="text-2xl font-extrabold text-emerald-600">
                          ৳{order.totalAmount.toFixed(2)}
                        </p>
                      </div>

                      <Link
                        href={`/dashboard/customer/my-orders/${order._id}`}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-700"
                      >
                        View Details
                        <ArrowRight size={16} />
                      </Link>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

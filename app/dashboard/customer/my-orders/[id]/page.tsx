
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import toast from "react-hot-toast";

import { useJwt } from "@/providers/JwtProvider";
import { apiFetch } from "@/lib/api-fetch";

import {
  ArrowLeft,
  Package,
  MapPin,
  Phone,
  CalendarDays,
  CreditCard,
  Truck,
  CheckCircle2,
  Clock,
  XCircle,
  Loader2,
  RefreshCw,
  ShoppingBag,
  Receipt,
  User,
} from "lucide-react";

interface OrderItem {
  productId: string;
  productName: string;
  productImage?: string;
  quantity: number;
  price: number;
  subtotal: number;
}

interface ShippingAddress {
  fullName: string;
  phone: string;
  address: string;
  city: string;
  postalCode?: string;
}

interface CustomerOrderDetails {
  _id: string;
  orderNumber: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  deliveryCharge: number;
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: string;
  orderStatus: string;
  shippingAddress: ShippingAddress;
  createdAt: string;
  updatedAt?: string;
}

const ORDER_STEPS = [
  {
    status: "pending",
    label: "Order Placed",
    description: "Your order has been received.",
    icon: ShoppingBag,
  },
  {
    status: "confirmed",
    label: "Confirmed",
    description: "Your order has been confirmed.",
    icon: CheckCircle2,
  },
  {
    status: "processing",
    label: "Processing",
    description: "Your products are being prepared.",
    icon: Package,
  },
  {
    status: "shipped",
    label: "Shipped",
    description: "Your order is on its way.",
    icon: Truck,
  },
  {
    status: "out_for_delivery",
    label: "Out for Delivery",
    description: "Your order is arriving soon.",
    icon: MapPin,
  },
  {
    status: "delivered",
    label: "Delivered",
    description: "Your order has been delivered.",
    icon: CheckCircle2,
  },
];

const formatCurrency = (amount: number) =>
  `৳${Number(amount || 0).toLocaleString("en-BD")}`;

const formatDate = (date: string) => {
  if (!date) return "N/A";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "N/A";
  }

  return parsedDate.toLocaleString("en-BD", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

const formatStatus = (status: string) =>
  (status || "N/A")
    .replaceAll("_", " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());

export default function CustomerOrderDetailsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();

  const orderId = params.id;

  const { accessToken, isTokenLoading } = useJwt();

  const [order, setOrder] =
    useState<CustomerOrderDetails | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  // Fetch order details
  useEffect(() => {
    if (isTokenLoading) return;

    if (!accessToken) {
      router.replace(
        `/signIn?callbackURL=${encodeURIComponent(
          `/dashboard/customer/my-orders/${orderId}`
        )}`
      );
      return;
    }

    if (!orderId) return;

    const controller = new AbortController();

    let timedOut = false;

    const timeoutId = window.setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, 15000);

    const loadOrder = async () => {
      try {
        const response = await apiFetch(
          `/api/orders/my-orders/${encodeURIComponent(orderId)}`,
          {
            method: "GET",
            accessToken,
            cache: "no-store",
            signal: controller.signal,
          }
        );

        const result = await response.json();

        if (controller.signal.aborted) return;

        if (response.status === 401) {
          toast.error(
            "Your session has expired. Please login again."
          );

          router.replace(
            `/signIn?callbackURL=${encodeURIComponent(
              `/dashboard/customer/my-orders/${orderId}`
            )}`
          );

          return;
        }

        if (response.status === 403) {
          throw new Error(
            result.message ||
              "You do not have permission to view this order."
          );
        }

        if (response.status === 404) {
          throw new Error(
            result.message || "Order not found."
          );
        }

        if (!response.ok || !result.success || !result.data) {
          throw new Error(
            result.message || "Failed to load order details."
          );
        }

        setOrder(result.data);
        setError("");
      } catch (err) {
        if (controller.signal.aborted && !timedOut) {
          return;
        }

        const message = timedOut
          ? "Request timed out. Please check your connection and try again."
          : err instanceof Error
            ? err.message
            : "Something went wrong.";

        setError(message);
        setOrder(null);

        toast.error(message);
      } finally {
        window.clearTimeout(timeoutId);

        if (!controller.signal.aborted || timedOut) {
          setLoading(false);
        }
      }
    };

    void loadOrder();

    return () => {
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, [
    accessToken,
    isTokenLoading,
    orderId,
    refreshKey,
    router,
  ]);

  // Retry
  const handleRetry = () => {
    setOrder(null);
    setError("");
    setLoading(true);
    setRefreshKey((previous) => previous + 1);
  };

  // Loading
  if (isTokenLoading || loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
        <Loader2 className="h-10 w-10 animate-spin text-green-600" />

        <p className="text-sm font-medium text-gray-500">
          Loading order details...
        </p>

        <p className="text-xs text-gray-400">
          Please wait while we fetch your order.
        </p>
      </div>
    );
  }

  // Error
  if (error || !order) {
    return (
      <div className="mx-auto flex min-h-[55vh] max-w-xl flex-col items-center justify-center px-5 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-red-500">
          <XCircle size={32} />
        </div>

        <h2 className="mt-5 text-xl font-bold text-gray-900">
          Unable to Load Order
        </h2>

        <p className="mt-2 text-sm leading-6 text-gray-500">
          {error || "Order details could not be found."}
        </p>

        <button
          type="button"
          onClick={handleRetry}
          className="mt-6 flex items-center gap-2 rounded-lg bg-green-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-700"
        >
          <RefreshCw size={17} />
          Try Again
        </button>

        <Link
          href="/dashboard/customer/my-orders"
          className="mt-4 text-sm font-medium text-green-600 hover:underline"
        >
          Back to My Orders
        </Link>
      </div>
    );
  }

  const currentStatusIndex = ORDER_STEPS.findIndex(
    (step) => step.status === order.orderStatus
  );

  const isCancelled = order.orderStatus === "cancelled";
  const isDelivered = order.orderStatus === "delivered";

  const paymentStatus = order.paymentStatus?.toLowerCase();
  const paymentMethod = order.paymentMethod?.toLowerCase();

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 p-4 md:p-6">
      {/* Back Button */}
      <Link
        href="/dashboard/customer/my-orders"
        className="inline-flex items-center gap-2 text-sm font-medium text-gray-600 transition hover:text-green-600"
      >
        <ArrowLeft size={18} />
        Back to My Orders
      </Link>

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm md:flex-row md:items-center md:p-6">
        <div>
          <div className="flex items-center gap-2 text-green-600">
            <Package size={20} />
            <span className="text-sm font-semibold">
              Order Details
            </span>
          </div>

          <h1 className="mt-2 break-all text-xl font-bold text-gray-900 md:text-2xl">
            {order.orderNumber}
          </h1>

          <p className="mt-2 flex items-center gap-2 text-sm text-gray-500">
            <CalendarDays size={16} />
            {formatDate(order.createdAt)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span
            className={`rounded-full px-4 py-2 text-sm font-semibold ${
              isCancelled
                ? "bg-red-50 text-red-600"
                : isDelivered
                  ? "bg-green-50 text-green-700"
                  : "bg-blue-50 text-blue-700"
            }`}
          >
            {formatStatus(order.orderStatus)}
          </span>

          <span className="rounded-full bg-gray-100 px-4 py-2 text-sm font-semibold text-gray-700">
            {formatCurrency(order.totalAmount)}
          </span>
        </div>
      </div>

      {/* Cancelled Notice */}
      {isCancelled && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
          <XCircle size={22} className="mt-0.5 shrink-0" />

          <div>
            <p className="font-semibold">Order Cancelled</p>
            <p className="mt-1 text-sm">
              This order has been cancelled and will not be delivered.
            </p>
          </div>
        </div>
      )}

      {/* Order Tracking */}
      {!isCancelled && (
        <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm md:p-6">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-50 text-green-600">
              <Truck size={22} />
            </div>

            <div>
              <h2 className="font-bold text-gray-900">
                Order Tracking
              </h2>

              <p className="text-sm text-gray-500">
                Follow your order progress.
              </p>
            </div>
          </div>

          <div className="space-y-6">
            {ORDER_STEPS.map((step, index) => {
              const Icon = step.icon;

              const completed =
                currentStatusIndex >= index &&
                currentStatusIndex !== -1;

              const active = currentStatusIndex === index;

              return (
                <div
                  key={step.status}
                  className="relative flex gap-4"
                >
                  {index !== ORDER_STEPS.length - 1 && (
                    <div
                      className={`absolute left-5 top-11 h-[calc(100%+8px)] w-0.5 ${
                        completed && index < currentStatusIndex
                          ? "bg-green-500"
                          : "bg-gray-200"
                      }`}
                    />
                  )}

                  <div
                    className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                      completed
                        ? "bg-green-600 text-white"
                        : "bg-gray-100 text-gray-400"
                    }`}
                  >
                    <Icon size={19} />
                  </div>

                  <div className="pt-1">
                    <p
                      className={`text-sm font-semibold ${
                        active
                          ? "text-green-700"
                          : completed
                            ? "text-gray-900"
                            : "text-gray-400"
                      }`}
                    >
                      {step.label}
                    </p>

                    <p className="mt-1 text-xs text-gray-500">
                      {step.description}
                    </p>

                    {active && (
                      <span className="mt-2 inline-block rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                        Current Status
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Main Content */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Products */}
        <div className="space-y-6 lg:col-span-2">
          <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
            <div className="flex items-center gap-3 border-b border-gray-100 p-5">
              <ShoppingBag className="text-green-600" size={21} />

              <h2 className="font-bold text-gray-900">
                Ordered Products ({order.items?.length || 0})
              </h2>
            </div>

            <div className="divide-y divide-gray-100">
              {order.items?.map((item, index) => (
                <div
                  key={`${item.productId}-${index}`}
                  className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center"
                >
                  <div className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gray-50">
                    {item.productImage ? (
                      <Image
                        src={item.productImage}
                        alt={item.productName || "Product"}
                        fill
                        unoptimized
                        className="object-contain p-2"
                      />
                    ) : (
                      <Package size={30} className="text-gray-300" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="font-semibold text-gray-900">
                      {item.productName}
                    </h3>

                    <p className="mt-1 text-sm text-gray-500">
                      Quantity: {item.quantity}
                    </p>

                    <p className="mt-1 text-sm text-gray-500">
                      Price: {formatCurrency(item.price)}
                    </p>
                  </div>

                  <div className="text-left sm:text-right">
                    <p className="font-bold text-gray-900">
                      {formatCurrency(item.subtotal)}
                    </p>
                  </div>
                </div>
              ))}

              {(!order.items || order.items.length === 0) && (
                <p className="p-6 text-center text-sm text-gray-500">
                  No products found in this order.
                </p>
              )}
            </div>
          </section>

          {/* Shipping Information */}
          <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-50 text-green-600">
                <MapPin size={21} />
              </div>

              <h2 className="font-bold text-gray-900">
                Delivery Information
              </h2>
            </div>

            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <User size={18} className="mt-0.5 text-gray-400" />

                <div>
                  <p className="text-xs text-gray-500">Full Name</p>
                  <p className="mt-1 text-sm font-semibold text-gray-900">
                    {order.shippingAddress?.fullName || "N/A"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone size={18} className="mt-0.5 text-gray-400" />

                <div>
                  <p className="text-xs text-gray-500">Phone Number</p>
                  <p className="mt-1 text-sm font-semibold text-gray-900">
                    {order.shippingAddress?.phone || "N/A"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin size={18} className="mt-0.5 text-gray-400" />

                <div>
                  <p className="text-xs text-gray-500">
                    Delivery Address
                  </p>

                  <p className="mt-1 text-sm font-semibold leading-6 text-gray-900">
                    {order.shippingAddress?.address || "N/A"},{" "}
                    {order.shippingAddress?.city || ""}
                    {order.shippingAddress?.postalCode &&
                      ` - ${order.shippingAddress.postalCode}`}
                  </p>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Payment Summary */}
        <aside className="space-y-6">
          <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="mb-5 flex items-center gap-3">
              <Receipt className="text-green-600" size={21} />

              <h2 className="font-bold text-gray-900">
                Order Summary
              </h2>
            </div>

            <div className="space-y-4 text-sm">
              <div className="flex justify-between gap-3 text-gray-600">
                <span>Subtotal</span>

                <span className="font-medium text-gray-900">
                  {formatCurrency(order.subtotal)}
                </span>
              </div>

              <div className="flex justify-between gap-3 text-gray-600">
                <span>Discount</span>

                <span className="font-medium text-green-600">
                  -{formatCurrency(order.discount)}
                </span>
              </div>

              <div className="flex justify-between gap-3 text-gray-600">
                <span>Delivery Charge</span>

                <span className="font-medium text-gray-900">
                  {formatCurrency(order.deliveryCharge)}
                </span>
              </div>

              <div className="border-t border-dashed border-gray-200 pt-4">
                <div className="flex justify-between gap-3">
                  <span className="font-bold text-gray-900">
                    Total Amount
                  </span>

                  <span className="text-lg font-bold text-green-700">
                    {formatCurrency(order.totalAmount)}
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* Payment Details */}
          <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="mb-5 flex items-center gap-3">
              <CreditCard className="text-green-600" size={21} />

              <h2 className="font-bold text-gray-900">
                Payment Information
              </h2>
            </div>

            <div className="space-y-4">
              <div>
                <p className="text-xs text-gray-500">
                  Payment Method
                </p>

                <p className="mt-1 font-semibold text-gray-900">
                  {paymentMethod === "cod"
                    ? "Cash on Delivery"
                    : formatStatus(order.paymentMethod || "N/A")}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">
                  Payment Status
                </p>

                <span
                  className={`mt-2 inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${
                    paymentStatus === "paid"
                      ? "bg-green-50 text-green-700"
                      : paymentStatus === "failed"
                        ? "bg-red-50 text-red-600"
                        : "bg-yellow-50 text-yellow-700"
                  }`}
                >
                  {paymentStatus === "paid" ? (
                    <CheckCircle2 size={14} />
                  ) : (
                    <Clock size={14} />
                  )}

                  {formatStatus(order.paymentStatus || "pending")}
                </span>
              </div>
            </div>
          </section>

          {/* Help */}
          <section className="rounded-2xl border border-green-100 bg-green-50 p-5">
            <h3 className="font-bold text-gray-900">
              Need Help?
            </h3>

            <p className="mt-2 text-sm leading-6 text-gray-600">
              If you have any questions about your order, please
              contact our support team.
            </p>

            <Link
              href="/contact"
              className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-green-700 hover:underline"
            >
              Contact Support
              <ArrowLeft size={15} className="rotate-180" />
            </Link>
          </section>
        </aside>
      </div>
    </div>
  );
}

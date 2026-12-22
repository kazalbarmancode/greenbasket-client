
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

import {
  Activity,
  ArrowUpRight,
  BadgeCheck,
  CalendarDays,
  Clock,
  DollarSign,
  Loader2,
  Package,
  RefreshCw,
  ShoppingBag,
  Tag,
  TrendingUp,
} from "lucide-react";

import {
  getManagerSales,
  type ManagerSalesReport,
} from "@/lib/order-api";

import { useJwt } from "@/providers/JwtProvider";

const currencyFormatter = new Intl.NumberFormat("en-BD", {
  style: "currency",
  currency: "BDT",
  maximumFractionDigits: 0,
});

const formatCurrency = (amount: number) =>
  currencyFormatter.format(amount || 0);

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

const isUnauthorizedError = (error: unknown) => {
  const message =
    error instanceof Error ? error.message.toLowerCase() : "";

  return (
    message.includes("401") ||
    message.includes("unauthorized") ||
    message.includes("access token") ||
    message.includes("token expired") ||
    message.includes("invalid token")
  );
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

const StatCard = ({
  title,
  value,
  description,
  icon: Icon,
  iconColor,
}: {
  title: string;
  value: string;
  description: string;
  icon: React.ElementType;
  iconColor: string;
}) => (
  <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
    <div className="flex items-center justify-between">
      <p className="text-sm font-medium text-gray-500">{title}</p>

      <div className={`rounded-xl p-3 ${iconColor}`}>
        <Icon size={21} />
      </div>
    </div>

    <h3 className="mt-4 text-2xl font-bold text-gray-900">
      {value}
    </h3>

    <p className="mt-2 text-xs text-gray-500">{description}</p>
  </div>
);

export default function StoreManagerSalesPage() {
  const router = useRouter();

  const {
    accessToken,
    isTokenLoading,
    refreshAccessToken,
  } = useJwt();

  const [report, setReport] = useState<ManagerSalesReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    if (isTokenLoading) return;

    if (!accessToken) {
      router.replace(
        `/sign-in?callbackURL=${encodeURIComponent(
          "/dashboard/store-manager/sales"
        )}`
      );
      return;
    }

    let cancelled = false;

    const loadSales = async () => {
      try {
        setError("");

        let token = accessToken;
        let data: ManagerSalesReport;

        try {
          data = await getManagerSales(token);
        } catch (err) {
          if (!isUnauthorizedError(err)) {
            throw err;
          }

          const newToken = await refreshAccessToken();

          if (!newToken) {
            router.replace(
              `/sign-in?callbackURL=${encodeURIComponent(
                "/dashboard/store-manager/sales"
              )}`
            );
            return;
          }

          token = newToken;
          data = await getManagerSales(token);
        }

        if (cancelled) return;

        setReport(data);
        setError("");

        if (refreshKey > 0) {
          toast.success("Sales report refreshed successfully!");
        }
      } catch (err) {
        if (cancelled) return;

        const message =
          err instanceof Error
            ? err.message
            : "Failed to load sales report.";

        setError(message);
        toast.error(message);
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void loadSales();

    return () => {
      cancelled = true;
    };
  }, [
    accessToken,
    isTokenLoading,
    refreshAccessToken,
    router,
    refreshKey,
  ]);

  const handleRefresh = () => {
    if (loading) return;

    setLoading(true);
    setError("");
    setRefreshKey((previous) => previous + 1);
  };

  if (isTokenLoading || (loading && !report)) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <Loader2
            className="mx-auto animate-spin text-emerald-600"
            size={36}
          />
          <p className="mt-3 text-sm text-gray-500">
            Loading sales report...
          </p>
        </div>
      </div>
    );
  }

  if (error && !report) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center p-5">
        <div className="w-full max-w-md rounded-2xl border border-red-200 bg-white p-8 text-center">
          <Activity className="mx-auto text-red-500" size={38} />

          <h2 className="mt-4 text-lg font-bold text-gray-900">
            Unable to load sales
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

  if (!report) return null;

  const { summary, dailySales, recentOrders } = report;

  const maxRevenue = Math.max(
    ...dailySales.map((day) => day.revenue),
    1
  );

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

            <span className="text-gray-900">Sales</span>
          </div>

          <h1 className="mt-3 text-2xl font-bold text-gray-900 sm:text-3xl">
            Sales Overview
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Monitor your store revenue and order performance.
          </p>
        </div>

        <button
          onClick={handleRefresh}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50 disabled:opacity-60"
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
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          title="Total Revenue"
          value={formatCurrency(summary.totalRevenue)}
          description="Revenue from completed sales"
          icon={DollarSign}
          iconColor="bg-emerald-100 text-emerald-600"
        />

        <StatCard
          title="Total Orders"
          value={summary.totalOrders.toString()}
          description="All orders received by your store"
          icon={ShoppingBag}
          iconColor="bg-blue-100 text-blue-600"
        />

        <StatCard
          title="Total Discount"
          value={formatCurrency(summary.totalDiscount)}
          description="Discount given on completed sales"
          icon={Tag}
          iconColor="bg-purple-100 text-purple-600"
        />

        <StatCard
          title="Pending Orders"
          value={summary.pendingOrders.toString()}
          description="Orders waiting for confirmation"
          icon={Clock}
          iconColor="bg-amber-100 text-amber-600"
        />

        <StatCard
          title="Processing Orders"
          value={summary.processingOrders.toString()}
          description="Confirmed and delivery in progress"
          icon={Package}
          iconColor="bg-indigo-100 text-indigo-600"
        />

        <StatCard
          title="Delivered Orders"
          value={summary.deliveredOrders.toString()}
          description="Successfully completed sales"
          icon={BadgeCheck}
          iconColor="bg-teal-100 text-teal-600"
        />
      </div>

      {/* Sales Chart */}
      <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <TrendingUp className="text-emerald-600" size={21} />

              <h2 className="text-lg font-bold text-gray-900">
                Sales Performance
              </h2>
            </div>

            <p className="mt-1 text-sm text-gray-500">
              Revenue over the last 7 days
            </p>
          </div>

          <span className="inline-flex w-fit items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
            <CalendarDays size={14} />
            Last 7 Days
          </span>
        </div>

        <div className="mt-8">
          {dailySales.every((day) => day.revenue === 0) ? (
            <div className="flex h-56 items-center justify-center rounded-xl bg-gray-50">
              <p className="text-sm text-gray-500">
                No completed sales in the last 7 days.
              </p>
            </div>
          ) : (
            <div className="flex h-56 items-end gap-2 border-b border-gray-200 px-1 sm:gap-4">
              {dailySales.map((day) => {
                const height = Math.max(
                  (day.revenue / maxRevenue) * 100,
                  day.revenue > 0 ? 5 : 0
                );

                return (
                  <div
                    key={day.date}
                    className="flex h-full min-w-0 flex-1 flex-col items-center justify-end"
                  >
                    <span className="mb-2 text-center text-[10px] font-semibold text-gray-600 sm:text-xs">
                      {day.revenue > 0
                        ? formatCurrency(day.revenue)
                        : ""}
                    </span>

                    <div className="flex h-[70%] w-full items-end justify-center">
                      <div
                        title={`${formatDate(day.date)}: ${formatCurrency(day.revenue)} (${day.orders} orders)`}
                        className="w-full max-w-12 rounded-t-lg bg-emerald-500 transition-all duration-500 hover:bg-emerald-600"
                        style={{ height: `${height}%` }}
                      />
                    </div>

                    <span className="mt-3 text-[10px] text-gray-500 sm:text-xs">
                      {new Date(
                        day.date + "T12:00:00"
                      ).toLocaleDateString("en-US", {
                        weekday: "short",
                      })}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="mt-4 flex items-center justify-center gap-2 text-xs text-gray-500">
          <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500" />
          Daily Revenue
        </div>
      </section>

      {/* Recent Orders */}
      <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-gray-100 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              Recent Orders
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Your latest customer orders
            </p>
          </div>

          <Link
            href="/dashboard/store-manager/orders"
            className="text-sm font-semibold text-emerald-600 hover:text-emerald-700"
          >
            View All Orders →
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <div className="p-10 text-center">
            <ShoppingBag className="mx-auto text-gray-300" size={38} />

            <h3 className="mt-3 font-semibold text-gray-800">
              No orders yet
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              Customer orders will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-175.5 text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-5 py-4 font-semibold">Order</th>
                  <th className="px-5 py-4 font-semibold">Customer</th>
                  <th className="px-5 py-4 font-semibold">Date</th>
                  <th className="px-5 py-4 font-semibold">Payment</th>
                  <th className="px-5 py-4 font-semibold">Amount</th>
                  <th className="px-5 py-4 font-semibold">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {recentOrders.map((order) => (
                  <tr
                    key={order._id}
                    className="transition hover:bg-gray-50"
                  >
                    <td className="px-5 py-4 font-semibold text-gray-900">
                      {order.orderNumber}
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      {order.shippingAddress?.fullName || "Customer"}
                    </td>

                    <td className="px-5 py-4 whitespace-nowrap text-gray-500">
                      {formatDate(order.createdAt)}
                    </td>

                    <td className="px-5 py-4">
                      <span className="font-medium uppercase text-gray-600">
                        {order.paymentMethod}
                      </span>
                    </td>

                    <td className="px-5 py-4 font-semibold text-gray-900">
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
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Footer */}
      <div className="flex items-center gap-2 text-xs text-gray-400">
        <ArrowUpRight size={14} />
        Sales figures are based on the report returned by your store API.
      </div>
    </div>
  );
}

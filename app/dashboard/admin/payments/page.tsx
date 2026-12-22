
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  Search,
  CreditCard,
  CheckCircle2,
  Clock,
  XCircle,
  RefreshCw,
  Loader2,
  AlertCircle,
  Receipt,
  Banknote,
  Eye,
  X,
  Copy,
  CalendarDays,
  UserRound,
  Hash,
  Wallet,
  Filter,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";
import { useJwt } from "@/providers/JwtProvider";
import { apiFetch } from "@/lib/api-fetch";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

type PaymentStatus = "pending" | "paid" | "failed" | "refunded";
type PaymentMethod = "cod" | "stripe";

interface ShippingAddress {
  fullName?: string;
  phone?: string;
  address?: string;
  city?: string;
  postalCode?: string;
}

interface Payment {
  _id: string;
  orderNumber: string;
  customerId: string;
  totalAmount: number;
  subtotal: number;
  discount: number;
  deliveryCharge: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  paymentIntentId?: string;
  stripeSessionId?: string;
  orderStatus: string;
  shippingAddress?: ShippingAddress;
  paidAt?: string;
  createdAt: string;
  updatedAt: string;
}

interface PaymentSummary {
  totalPayments: number;
  totalAmount: number;
  paidPayments: number;
  pendingPayments: number;
  failedPayments: number;
  refundedPayments: number;
}

interface PaymentsResponse {
  success: boolean;
  message: string;
  data?: {
    payments: Payment[];
    summary: PaymentSummary;
  };
}

const EMPTY_SUMMARY: PaymentSummary = {
  totalPayments: 0,
  totalAmount: 0,
  paidPayments: 0,
  pendingPayments: 0,
  failedPayments: 0,
  refundedPayments: 0,
};

const currency = (amount: number) =>
  `৳${Number(amount || 0).toLocaleString("en-BD", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const formatDate = (date?: string) => {
  if (!date) return "N/A";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "N/A";

  return parsedDate.toLocaleString("en-BD", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const statusStyles: Record<PaymentStatus, string> = {
  paid: "bg-green-50 text-green-700 border-green-200",
  pending: "bg-amber-50 text-amber-700 border-amber-200",
  failed: "bg-red-50 text-red-700 border-red-200",
  refunded: "bg-purple-50 text-purple-700 border-purple-200",
};

export default function AdminPaymentsPage() {
  const router = useRouter();

  const { data: session, isPending } = authClient.useSession();

  const {
    accessToken,
    isTokenLoading,
    refreshAccessToken,
  } = useJwt();

  const role =
    session?.user &&
    "role" in session.user
      ? (session.user as { role?: string }).role
      : undefined;

  const [payments, setPayments] = useState<Payment[]>([]);
  const [summary, setSummary] =
    useState<PaymentSummary>(EMPTY_SUMMARY);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [methodFilter, setMethodFilter] = useState("all");

  const [selectedPayment, setSelectedPayment] =
    useState<Payment | null>(null);

  // JWT protected API request with automatic token refresh.
  const runWithFreshToken = useCallback(
    async (endpoint: string): Promise<Response> => {
      if (!API_URL) {
        throw new Error("NEXT_PUBLIC_API_URL is not configured.");
      }

      let token = accessToken;

      if (!token) {
        token = await refreshAccessToken();
      }

      if (!token) {
        toast.error("Your session has expired. Please login again.");

        router.replace(
          `/sign-in?callbackURL=${encodeURIComponent(
            "/dashboard/admin/payments"
          )}`
        );

        throw new Error("Please login to continue.");
      }

      let response = await apiFetch(endpoint, {
        method: "GET",
        cache: "no-store",
        accessToken: token,
      });

      // Retry once if the access token has expired.
      if (response.status === 401) {
        const newToken = await refreshAccessToken();

        if (!newToken) {
          toast.error("Your session has expired. Please login again.");

          router.replace(
            `/sign-in?callbackURL=${encodeURIComponent(
              "/dashboard/admin/payments"
            )}`
          );

          throw new Error("Your session has expired.");
        }

        response = await apiFetch(endpoint, {
          method: "GET",
          cache: "no-store",
          accessToken: newToken,
        });
      }

      if (response.status === 401) {
        router.replace(
          `/sign-in?callbackURL=${encodeURIComponent(
            "/dashboard/admin/payments"
          )}`
        );

        throw new Error("Please login again.");
      }

      if (response.status === 403) {
        throw new Error("You do not have admin permission.");
      }

      return response;
    },
    [accessToken, refreshAccessToken, router]
  );

  // Fetch payment records.
  const fetchPayments = useCallback(
    async (showRefresh = false) => {
      try {
        // Wait before setting state when called from an effect.
        await Promise.resolve();

        if (showRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError("");

        const response = await runWithFreshToken(
          "/api/orders/admin/payments"
        );

        const result: PaymentsResponse = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Failed to fetch payment records."
          );
        }

        setPayments(result.data?.payments || []);
        setSummary(result.data?.summary || EMPTY_SUMMARY);

        if (showRefresh) {
          toast.success("Payment records refreshed.");
        }
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : "Something went wrong while loading payments.";

        setError(message);

        if (
          !message.includes("Please login") &&
          !message.includes("session has expired")
        ) {
          toast.error(message);
        }
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [runWithFreshToken]
  );

  // Authentication and admin role protection.
  useEffect(() => {
    if (isPending || isTokenLoading) return;

    if (!session?.user) {
      router.replace(
        `/sign-in?callbackURL=${encodeURIComponent(
          "/dashboard/admin/payments"
        )}`
      );
      return;
    }

    if (role !== "admin") {
      toast.error("You do not have admin permission.");

      if (role === "store_manager") {
        router.replace("/dashboard/store-manager");
      } else if (role === "customer") {
        router.replace("/dashboard/customer");
      } else {
        router.replace("/");
      }
    }
  }, [
    session,
    isPending,
    isTokenLoading,
    role,
    router,
  ]);

  // Fetch payments after successful authentication.
  useEffect(() => {
    if (
      isPending ||
      isTokenLoading ||
      !session?.user ||
      role !== "admin" ||
      !accessToken
    ) {
      return;
    }

    let cancelled = false;

    const loadPayments = async () => {
      if (cancelled) return;

      await fetchPayments();
    };

    void loadPayments();

    return () => {
      cancelled = true;
    };
  }, [
    isPending,
    isTokenLoading,
    session,
    role,
    accessToken,
    fetchPayments,
  ]);

  // Search and filters.
  const filteredPayments = useMemo(() => {
    const query = search.trim().toLowerCase();

    return payments.filter((payment) => {
      const matchesSearch =
        !query ||
        payment.orderNumber?.toLowerCase().includes(query) ||
        payment.customerId?.toLowerCase().includes(query) ||
        payment.paymentIntentId?.toLowerCase().includes(query) ||
        payment.stripeSessionId?.toLowerCase().includes(query) ||
        payment.shippingAddress?.fullName
          ?.toLowerCase()
          .includes(query) ||
        payment.shippingAddress?.phone
          ?.toLowerCase()
          .includes(query);

      const matchesStatus =
        statusFilter === "all" ||
        payment.paymentStatus === statusFilter;

      const matchesMethod =
        methodFilter === "all" ||
        payment.paymentMethod === methodFilter;

      return matchesSearch && matchesStatus && matchesMethod;
    });
  }, [payments, search, statusFilter, methodFilter]);

  // Financial totals based on currently selected records.
  const paymentTotals = useMemo(() => {
    const totalPaymentValue = filteredPayments.reduce(
      (total, payment) =>
        total + Number(payment.totalAmount || 0),
      0
    );

    const totalStripePaid = filteredPayments
      .filter(
        (payment) =>
          payment.paymentMethod === "stripe" &&
          payment.paymentStatus === "paid"
      )
      .reduce(
        (total, payment) =>
          total + Number(payment.totalAmount || 0),
        0
      );

    const totalCODValue = filteredPayments
      .filter((payment) => payment.paymentMethod === "cod")
      .reduce(
        (total, payment) =>
          total + Number(payment.totalAmount || 0),
        0
      );

    return {
      totalPaymentValue,
      totalStripePaid,
      totalCODValue,
    };
  }, [filteredPayments]);

  const handleCopy = async (value?: string) => {
    if (!value) return;

    try {
      await navigator.clipboard.writeText(value);
      toast.success("Copied to clipboard.");
    } catch {
      toast.error("Unable to copy. Please copy manually.");
    }
  };

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("all");
    setMethodFilter("all");
    toast.success("Filters cleared.");
  };

  // Authentication loading state.
  if (isPending || isTokenLoading || loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-9 w-9 animate-spin text-green-600" />
          <p className="text-sm font-medium text-slate-500">
            Loading payment records...
          </p>
        </div>
      </div>
    );
  }

  if (!session?.user || role !== "admin") {
    return null;
  }

  return (
    <div className="min-h-screen space-y-6 bg-slate-50/70 p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <div className="rounded-xl bg-green-100 p-2 text-green-700">
              <Wallet className="h-5 w-5" />
            </div>

            <span className="text-sm font-semibold text-green-700">
              Administration
            </span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Payment History
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Monitor Stripe payments, Cash on Delivery orders, and payment
            records.
          </p>
        </div>

        <button
          onClick={() => fetchPayments(true)}
          disabled={refreshing}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw
            className={`h-4 w-4 ${
              refreshing ? "animate-spin" : ""
            }`}
          />
          {refreshing ? "Refreshing..." : "Refresh Payments"}
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />

          <div className="flex-1 text-sm">{error}</div>

          <button
            onClick={() => setError("")}
            aria-label="Close error"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Financial Summary */}
      <section>
        <div className="mb-4 flex items-center gap-2">
          <Receipt className="h-5 w-5 text-slate-500" />

          <h2 className="font-bold text-slate-800">
            Financial Overview
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <StatCard
            title="Total Payment Value"
            value={currency(paymentTotals.totalPaymentValue)}
            description="Total value of selected payment records"
            icon={<Receipt className="h-5 w-5" />}
            iconStyle="bg-blue-50 text-blue-600"
          />

          <StatCard
            title="Total Stripe Paid"
            value={currency(paymentTotals.totalStripePaid)}
            description="Successfully paid through Stripe"
            icon={<CreditCard className="h-5 w-5" />}
            iconStyle="bg-green-50 text-green-600"
          />

          <StatCard
            title="Total COD Value"
            value={currency(paymentTotals.totalCODValue)}
            description="Cash on Delivery order value"
            icon={<Banknote className="h-5 w-5" />}
            iconStyle="bg-amber-50 text-amber-600"
          />
        </div>
      </section>

      {/* Payment Status Summary */}
      <section>
        <h2 className="mb-4 font-bold text-slate-800">
          Payment Status Summary
        </h2>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <SmallStat
            title="Total Payments"
            value={summary.totalPayments}
            icon={<Receipt className="h-5 w-5" />}
            iconStyle="bg-slate-100 text-slate-600"
          />

          <SmallStat
            title="Paid Payments"
            value={summary.paidPayments}
            icon={<CheckCircle2 className="h-5 w-5" />}
            iconStyle="bg-green-50 text-green-600"
          />

          <SmallStat
            title="Pending Payments"
            value={summary.pendingPayments}
            icon={<Clock className="h-5 w-5" />}
            iconStyle="bg-amber-50 text-amber-600"
          />

          <SmallStat
            title="Failed Payments"
            value={summary.failedPayments}
            icon={<XCircle className="h-5 w-5" />}
            iconStyle="bg-red-50 text-red-600"
          />
        </div>
      </section>

      {/* Filters */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="mb-4 flex items-center gap-2">
          <Filter className="h-5 w-5 text-slate-500" />

          <h2 className="font-bold text-slate-800">
            Search & Filters
          </h2>
        </div>

        <div className="grid gap-3 lg:grid-cols-[1fr_190px_190px_auto]">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search order, customer, transaction..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-green-500 focus:ring-2 focus:ring-green-100"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-green-500"
          >
            <option value="all">All Statuses</option>
            <option value="paid">Paid</option>
            <option value="pending">Pending</option>
            <option value="failed">Failed</option>
            <option value="refunded">Refunded</option>
          </select>

          <select
            value={methodFilter}
            onChange={(event) => setMethodFilter(event.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-green-500"
          >
            <option value="all">All Methods</option>
            <option value="stripe">Stripe</option>
            <option value="cod">Cash on Delivery</option>
          </select>

          <button
            onClick={clearFilters}
            className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            Clear Filters
          </button>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span>
            Showing{" "}
            <strong className="text-slate-700">
              {filteredPayments.length}
            </strong>{" "}
            of{" "}
            <strong className="text-slate-700">
              {payments.length}
            </strong>{" "}
            payment records
          </span>

          <span>
            Financial totals above reflect the currently filtered records.
          </span>
        </div>
      </section>

      {/* Payments Table */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-2 border-b border-slate-100 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-bold text-slate-900">
              All Payment Records
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              View payment information and transaction details.
            </p>
          </div>

          <span className="w-fit rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
            {filteredPayments.length} Records
          </span>
        </div>

        {filteredPayments.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
            <div className="mb-3 rounded-2xl bg-slate-100 p-4 text-slate-400">
              <Receipt className="h-8 w-8" />
            </div>

            <h3 className="font-semibold text-slate-800">
              No payment records found
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Try changing your search or filters.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-237.5 text-left">
              <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-4 font-semibold">Order</th>
                  <th className="px-5 py-4 font-semibold">Customer</th>
                  <th className="px-5 py-4 font-semibold">Method</th>
                  <th className="px-5 py-4 font-semibold">
                    Transaction ID
                  </th>
                  <th className="px-5 py-4 font-semibold">Amount</th>
                  <th className="px-5 py-4 font-semibold">Status</th>
                  <th className="px-5 py-4 font-semibold">Date</th>
                  <th className="px-5 py-4 text-right font-semibold">
                    Action
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredPayments.map((payment) => {
                  const transactionId =
                    payment.paymentIntentId ||
                    payment.stripeSessionId ||
                    null;

                  return (
                    <tr
                      key={payment._id}
                      className="transition hover:bg-slate-50/80"
                    >
                      <td className="px-5 py-4">
                        <p className="font-semibold text-slate-800">
                          {payment.orderNumber}
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                          {payment._id.slice(-8)}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <p className="max-w-40 truncate text-sm font-medium text-slate-700">
                          {payment.shippingAddress?.fullName ||
                            "Customer"}
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                          ID: {payment.customerId?.slice(-8) || "N/A"}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <MethodBadge method={payment.paymentMethod} />
                      </td>

                      <td className="px-5 py-4">
                        {transactionId ? (
                          <div className="flex items-center gap-2">
                            <span className="max-w-32 truncate font-mono text-xs text-slate-600">
                              {transactionId}
                            </span>

                            <button
                              onClick={() => handleCopy(transactionId)}
                              title="Copy transaction ID"
                              className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-green-600"
                            >
                              <Copy className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">
                            N/A
                          </span>
                        )}
                      </td>

                      <td className="px-5 py-4">
                        <span className="font-bold text-slate-800">
                          {currency(payment.totalAmount)}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <StatusBadge status={payment.paymentStatus} />
                      </td>

                      <td className="px-5 py-4 text-xs text-slate-500">
                        {formatDate(
                          payment.paidAt || payment.createdAt
                        )}
                      </td>

                      <td className="px-5 py-4 text-right">
                        <button
                          onClick={() => setSelectedPayment(payment)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-green-200 hover:bg-green-50 hover:text-green-700"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Details
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Payment Details Modal */}
      {selectedPayment && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
          onClick={() => setSelectedPayment(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="payment-modal-title"
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="sticky top-0 flex items-center justify-between border-b border-slate-100 bg-white p-5">
              <div>
                <h2
                  id="payment-modal-title"
                  className="text-lg font-bold text-slate-900"
                >
                  Payment Details
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  {selectedPayment.orderNumber}
                </p>
              </div>

              <button
                onClick={() => setSelectedPayment(null)}
                className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                aria-label="Close modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-6 p-5">
              {/* Amount */}
              <div className="rounded-2xl border border-green-100 bg-green-50/70 p-5">
                <p className="text-sm font-medium text-green-700">
                  Order Total
                </p>

                <p className="mt-2 text-3xl font-bold text-slate-900">
                  {currency(selectedPayment.totalAmount)}
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <StatusBadge status={selectedPayment.paymentStatus} />
                  <MethodBadge method={selectedPayment.paymentMethod} />
                </div>
              </div>

              {/* Payment Information */}
              <div>
                <h3 className="mb-3 flex items-center gap-2 font-bold text-slate-800">
                  <CreditCard className="h-4 w-4 text-green-600" />
                  Payment Information
                </h3>

                <div className="grid gap-3 sm:grid-cols-2">
                  <DetailRow
                    label="Order Number"
                    value={selectedPayment.orderNumber}
                    icon={<Hash className="h-4 w-4" />}
                  />

                  <DetailRow
                    label="Payment Method"
                    value={
                      selectedPayment.paymentMethod === "stripe"
                        ? "Stripe"
                        : "Cash on Delivery"
                    }
                    icon={<Wallet className="h-4 w-4" />}
                  />

                  <DetailRow
                    label="Payment Status"
                    value={selectedPayment.paymentStatus}
                  />

                  <DetailRow
                    label="Order Status"
                    value={selectedPayment.orderStatus?.replaceAll(
                      "_",
                      " "
                    )}
                  />

                  <DetailRow
                    label="Created At"
                    value={formatDate(selectedPayment.createdAt)}
                    icon={<CalendarDays className="h-4 w-4" />}
                  />

                  <DetailRow
                    label="Paid At"
                    value={
                      selectedPayment.paidAt
                        ? formatDate(selectedPayment.paidAt)
                        : "Not recorded"
                    }
                    icon={<CalendarDays className="h-4 w-4" />}
                  />
                </div>
              </div>

              {/* Transaction */}
              {(selectedPayment.paymentIntentId ||
                selectedPayment.stripeSessionId) && (
                <div>
                  <h3 className="mb-3 font-bold text-slate-800">
                    Transaction Information
                  </h3>

                  {selectedPayment.paymentIntentId && (
                    <CopyDetail
                      label="Payment Intent ID"
                      value={selectedPayment.paymentIntentId}
                      onCopy={handleCopy}
                    />
                  )}

                  {selectedPayment.stripeSessionId && (
                    <div className="mt-3">
                      <CopyDetail
                        label="Stripe Session ID"
                        value={selectedPayment.stripeSessionId}
                        onCopy={handleCopy}
                      />
                    </div>
                  )}
                </div>
              )}

              {/* Amount Breakdown */}
              <div>
                <h3 className="mb-3 font-bold text-slate-800">
                  Amount Breakdown
                </h3>

                <div className="space-y-3 rounded-xl border border-slate-100 p-4">
                  <AmountRow
                    label="Subtotal"
                    value={selectedPayment.subtotal}
                  />

                  <AmountRow
                    label="Discount"
                    value={-Number(selectedPayment.discount || 0)}
                    negative
                  />

                  <AmountRow
                    label="Delivery Charge"
                    value={selectedPayment.deliveryCharge}
                  />

                  <div className="border-t border-dashed border-slate-200 pt-3">
                    <AmountRow
                      label="Total Amount"
                      value={selectedPayment.totalAmount}
                      bold
                    />
                  </div>
                </div>
              </div>

              {/* Customer Information */}
              <div>
                <h3 className="mb-3 flex items-center gap-2 font-bold text-slate-800">
                  <UserRound className="h-4 w-4 text-green-600" />
                  Customer & Shipping Information
                </h3>

                <div className="grid gap-3 sm:grid-cols-2">
                  <DetailRow
                    label="Customer Name"
                    value={
                      selectedPayment.shippingAddress?.fullName ||
                      "N/A"
                    }
                  />

                  <DetailRow
                    label="Phone"
                    value={
                      selectedPayment.shippingAddress?.phone || "N/A"
                    }
                  />

                  <DetailRow
                    label="City"
                    value={
                      selectedPayment.shippingAddress?.city || "N/A"
                    }
                  />

                  <DetailRow
                    label="Postal Code"
                    value={
                      selectedPayment.shippingAddress?.postalCode ||
                      "N/A"
                    }
                  />

                  <div className="sm:col-span-2">
                    <DetailRow
                      label="Shipping Address"
                      value={
                        selectedPayment.shippingAddress?.address ||
                        "N/A"
                      }
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="sticky bottom-0 border-t border-slate-100 bg-white p-4 text-right">
              <button
                onClick={() => setSelectedPayment(null)}
                className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700"
              >
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({
  title,
  value,
  description,
  icon,
  iconStyle,
}: {
  title: string;
  value: string;
  description: string;
  icon: React.ReactNode;
  iconStyle: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500">
            {title}
          </p>

          <h3 className="mt-3 break-all text-2xl font-bold tracking-tight text-slate-900">
            {value}
          </h3>
        </div>

        <div className={`rounded-xl p-3 ${iconStyle}`}>
          {icon}
        </div>
      </div>

      <p className="mt-3 text-xs text-slate-400">
        {description}
      </p>
    </div>
  );
}

function SmallStat({
  title,
  value,
  icon,
  iconStyle,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
  iconStyle: string;
}) {
  return (
    <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div>
        <p className="text-sm font-medium text-slate-500">
          {title}
        </p>

        <p className="mt-2 text-2xl font-bold text-slate-900">
          {value.toLocaleString("en-BD")}
        </p>
      </div>

      <div className={`rounded-xl p-3 ${iconStyle}`}>
        {icon}
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: PaymentStatus }) {
  const icons = {
    paid: <CheckCircle2 className="h-3.5 w-3.5" />,
    pending: <Clock className="h-3.5 w-3.5" />,
    failed: <XCircle className="h-3.5 w-3.5" />,
    refunded: <RefreshCw className="h-3.5 w-3.5" />,
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold capitalize ${
        statusStyles[status]
      }`}
    >
      {icons[status]}
      {status}
    </span>
  );
}

function MethodBadge({ method }: { method: PaymentMethod }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
        method === "stripe"
          ? "bg-indigo-50 text-indigo-700"
          : "bg-amber-50 text-amber-700"
      }`}
    >
      {method === "stripe" ? (
        <CreditCard className="h-3.5 w-3.5" />
      ) : (
        <Banknote className="h-3.5 w-3.5" />
      )}

      {method === "stripe" ? "Stripe" : "COD"}
    </span>
  );
}

function DetailRow({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon?: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
      <p className="mb-1 flex items-center gap-1.5 text-xs text-slate-400">
        {icon}
        {label}
      </p>

      <p className="wrap-break-word text-sm font-semibold capitalize text-slate-700">
        {value || "N/A"}
      </p>
    </div>
  );
}

function AmountRow({
  label,
  value,
  negative,
  bold,
}: {
  label: string;
  value: number;
  negative?: boolean;
  bold?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span
        className={`text-sm ${
          bold
            ? "font-bold text-slate-900"
            : "text-slate-500"
        }`}
      >
        {label}
      </span>

      <span
        className={`text-sm ${
          bold
            ? "text-base font-bold text-slate-900"
            : negative
              ? "font-medium text-green-600"
              : "font-medium text-slate-700"
        }`}
      >
        {negative && value !== 0 ? "−" : ""}
        {currency(Math.abs(value))}
      </span>
    </div>
  );
}

function CopyDetail({
  label,
  value,
  onCopy,
}: {
  label: string;
  value: string;
  onCopy: (value: string) => void;
}) {
  return (
    <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
      <p className="mb-2 text-xs text-slate-400">
        {label}
      </p>

      <div className="flex items-center justify-between gap-2">
        <span className="break-all font-mono text-xs text-slate-700">
          {value}
        </span>

        <button
          onClick={() => onCopy(value)}
          className="shrink-0 rounded-lg p-2 text-slate-400 transition hover:bg-white hover:text-green-600"
          title="Copy"
        >
          <Copy className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

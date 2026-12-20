
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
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
} from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

type PaymentStatus = "pending" | "paid" | "failed" | "refunded";
type PaymentMethod = "cod" | "stripe";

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
  paidAt?: string;
  createdAt: string;
  updatedAt: string;
  shippingAddress?: {
    fullName?: string;
    phone?: string;
    address?: string;
    city?: string;
  };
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
  message?: string;
  data: {
    payments: Payment[];
    summary: PaymentSummary;
  };
}

const emptySummary: PaymentSummary = {
  totalPayments: 0,
  totalAmount: 0,
  paidPayments: 0,
  pendingPayments: 0,
  failedPayments: 0,
  refundedPayments: 0,
};

const formatMoney = (amount: number) =>
  `৳${Number(amount || 0).toLocaleString("en-BD", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const formatDate = (date?: string) => {
  if (!date) return "N/A";

  const parsed = new Date(date);

  return Number.isNaN(parsed.getTime())
    ? "N/A"
    : parsed.toLocaleString("en-BD", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
};

const statusStyle: Record<PaymentStatus, string> = {
  paid: "bg-green-100 text-green-700",
  pending: "bg-amber-100 text-amber-700",
  failed: "bg-red-100 text-red-700",
  refunded: "bg-purple-100 text-purple-700",
};

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [summary, setSummary] = useState<PaymentSummary>(emptySummary);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [methodFilter, setMethodFilter] = useState("all");
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);

  // Initial Fetch
  useEffect(() => {
    let isMounted = true;

    const loadPayments = async () => {
      try {
        if (!API_URL) {
          throw new Error("API URL is not configured.");
        }

        const response = await fetch(
          `${API_URL}/api/orders/admin/payments`,
          {
            method: "GET",
            credentials: "include",
            cache: "no-store",
          }
        );

        const result: PaymentsResponse = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Failed to load payments.");
        }

        if (isMounted) {
          setPayments(result.data?.payments || []);
          setSummary(result.data?.summary || emptySummary);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err instanceof Error ? err.message : "Something went wrong."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadPayments();

    return () => {
      isMounted = false;
    };
  }, []);

  // Refresh Payments
  const fetchPayments = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      if (!API_URL) {
        throw new Error("API URL is not configured.");
      }

      const response = await fetch(
        `${API_URL}/api/orders/admin/payments`,
        {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        }
      );

      const result: PaymentsResponse = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to load payments.");
      }

      setPayments(result.data?.payments || []);
      setSummary(result.data?.summary || emptySummary);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Search and Filters
  const filteredPayments = useMemo(() => {
    const searchValue = search.toLowerCase().trim();

    return payments.filter((payment) => {
      const matchesSearch =
        payment.orderNumber.toLowerCase().includes(searchValue) ||
        payment.customerId.toLowerCase().includes(searchValue) ||
        (payment.paymentIntentId || "").toLowerCase().includes(searchValue) ||
        (payment.shippingAddress?.fullName || "")
          .toLowerCase()
          .includes(searchValue);

      const matchesStatus =
        statusFilter === "all" ||
        payment.paymentStatus === statusFilter;

      const matchesMethod =
        methodFilter === "all" ||
        payment.paymentMethod === methodFilter;

      return matchesSearch && matchesStatus && matchesMethod;
    });
  }, [payments, search, statusFilter, methodFilter]);

  const handleCopy = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      setError("Could not copy to clipboard.");
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-6">

        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
              Payment Management
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Monitor transactions, payment methods and payment statuses.
            </p>
          </div>

          <button
            onClick={fetchPayments}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100 disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Refresh Payments
          </button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

          <StatCard
            title="Total Payments"
            value={summary.totalPayments}
            icon={<CreditCard size={23} />}
            color="blue"
          />

          <StatCard
            title="Successful Payments"
            value={summary.paidPayments}
            icon={<CheckCircle2 size={23} />}
            color="green"
          />

          <StatCard
            title="Pending Payments"
            value={summary.pendingPayments}
            icon={<Clock size={23} />}
            color="amber"
          />

          <StatCard
            title="Failed Payments"
            value={summary.failedPayments}
            icon={<XCircle size={23} />}
            color="red"
          />
        </div>

        {/* Total Amount */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Total Payment Value
          </p>
          <h2 className="mt-2 text-3xl font-bold text-slate-900">
            {formatMoney(summary.totalAmount)}
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Based on currently selected API records
          </p>
        </div>

        {/* Error */}
        {error && (
          <div className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={20} className="shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {/* Search and Filters */}
        <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm lg:flex-row">

          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              placeholder="Search order number, customer or transaction ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-green-500"
          >
            <option value="all">All Statuses</option>
            <option value="paid">Paid</option>
            <option value="pending">Pending</option>
            <option value="failed">Failed</option>
            <option value="refunded">Refunded</option>
          </select>

          <select
            value={methodFilter}
            onChange={(e) => setMethodFilter(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-green-500"
          >
            <option value="all">All Methods</option>
            <option value="stripe">Stripe</option>
            <option value="cod">Cash on Delivery</option>
          </select>
        </div>

        {/* Payments Table */}
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

          <div className="border-b border-slate-200 px-5 py-4">
            <h2 className="font-semibold text-slate-900">
              Payment Transactions
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Showing {filteredPayments.length} of {payments.length} payments
            </p>
          </div>

          {loading ? (
            <div className="flex min-h-64 items-center justify-center gap-3 text-slate-500">
              <Loader2 className="animate-spin" size={22} />
              Loading payments...
            </div>
          ) : filteredPayments.length === 0 ? (
            <div className="flex min-h-64 flex-col items-center justify-center px-4 text-center">
              <Receipt size={40} className="text-slate-300" />
              <h3 className="mt-3 font-semibold text-slate-700">
                No payments found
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
                    <th className="px-5 py-4 font-semibold">Method</th>
                    <th className="px-5 py-4 font-semibold">Transaction ID</th>
                    <th className="px-5 py-4 font-semibold">Amount</th>
                    <th className="px-5 py-4 font-semibold">Status</th>
                    <th className="px-5 py-4 font-semibold">Date</th>
                    <th className="px-5 py-4 font-semibold">Details</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredPayments.map((payment) => (
                    <tr key={payment._id} className="hover:bg-slate-50">

                      <td className="px-5 py-4">
                        <p className="font-semibold text-slate-800">
                          {payment.orderNumber}
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                          ID: {payment._id.slice(-8)}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-medium text-slate-700">
                          {payment.shippingAddress?.fullName || "Customer"}
                        </p>
                        <p className="text-xs text-slate-500">
                          {payment.customerId.slice(-8)}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <span className="inline-flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-700">
                          {payment.paymentMethod === "stripe" ? (
                            <CreditCard size={14} />
                          ) : (
                            <Banknote size={14} />
                          )}
                          {payment.paymentMethod === "stripe"
                            ? "Stripe"
                            : "COD"}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex max-w-52 items-center gap-2">
                          <span className="truncate text-xs text-slate-500">
                            {payment.paymentIntentId ||
                              payment.stripeSessionId ||
                              "N/A"}
                          </span>
                          {(payment.paymentIntentId || payment.stripeSessionId) && (
                            <button
                              onClick={() =>
                                handleCopy(
                                  payment.paymentIntentId ||
                                  payment.stripeSessionId ||
                                  ""
                                )
                              }
                              title="Copy transaction ID"
                              className="shrink-0 rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-green-600"
                            >
                              <Copy size={14} />
                            </button>
                          )}
                        </div>
                      </td>

                      <td className="px-5 py-4 font-semibold text-slate-800">
                        {formatMoney(payment.totalAmount)}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                            statusStyle[payment.paymentStatus]
                          }`}
                        >
                          {payment.paymentStatus}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-xs text-slate-500">
                        {formatDate(payment.paidAt || payment.createdAt)}
                      </td>

                      <td className="px-5 py-4">
                        <button
                          onClick={() => setSelectedPayment(payment)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-green-50 px-3 py-2 text-xs font-semibold text-green-700 transition hover:bg-green-100"
                        >
                          <Eye size={14} />
                          View
                        </button>
                      </td>

                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Payment Details Modal */}
        {selectedPayment && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4"
            onClick={() => setSelectedPayment(null)}
          >
            <div
              className="my-auto w-full max-w-xl rounded-2xl bg-white shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-slate-200 p-5">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    Payment Details
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    {selectedPayment.orderNumber}
                  </p>
                </div>

                <button
                  onClick={() => setSelectedPayment(null)}
                  className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="space-y-4 p-5">

                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500">Payment Status</span>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                      statusStyle[selectedPayment.paymentStatus]
                    }`}
                  >
                    {selectedPayment.paymentStatus}
                  </span>
                </div>

                <DetailRow
                  label="Order Number"
                  value={selectedPayment.orderNumber}
                />

                <DetailRow
                  label="Customer"
                  value={selectedPayment.shippingAddress?.fullName || "Customer"}
                />

                <DetailRow
                  label="Customer ID"
                  value={selectedPayment.customerId}
                />

                <DetailRow
                  label="Payment Method"
                  value={
                    selectedPayment.paymentMethod === "stripe"
                      ? "Stripe"
                      : "Cash on Delivery"
                  }
                />

                <DetailRow
                  label="Payment Intent ID"
                  value={selectedPayment.paymentIntentId || "N/A"}
                />

                <DetailRow
                  label="Stripe Session ID"
                  value={selectedPayment.stripeSessionId || "N/A"}
                />

                <div className="border-t border-slate-100 pt-3">
                  <DetailRow
                    label="Subtotal"
                    value={formatMoney(selectedPayment.subtotal)}
                  />
                  <DetailRow
                    label="Discount"
                    value={`-${formatMoney(selectedPayment.discount)}`}
                  />
                  <DetailRow
                    label="Delivery Charge"
                    value={formatMoney(selectedPayment.deliveryCharge)}
                  />
                  <DetailRow
                    label="Total Amount"
                    value={formatMoney(selectedPayment.totalAmount)}
                    strong
                  />
                </div>

                <DetailRow
                  label="Order Date"
                  value={formatDate(selectedPayment.createdAt)}
                />

                <DetailRow
                  label="Payment Date"
                  value={formatDate(
                    selectedPayment.paidAt || selectedPayment.updatedAt
                  )}
                />

                {selectedPayment.shippingAddress && (
                  <div className="rounded-lg bg-slate-50 p-4">
                    <p className="text-xs font-semibold uppercase text-slate-500">
                      Shipping Address
                    </p>
                    <p className="mt-2 text-sm font-medium text-slate-800">
                      {selectedPayment.shippingAddress.fullName}
                    </p>
                    <p className="mt-1 text-sm text-slate-600">
                      {selectedPayment.shippingAddress.phone}
                    </p>
                    <p className="mt-1 text-sm text-slate-600">
                      {selectedPayment.shippingAddress.address},{" "}
                      {selectedPayment.shippingAddress.city}
                    </p>
                  </div>
                )}
              </div>

              <div className="flex justify-end border-t border-slate-200 p-5">
                <button
                  onClick={() => setSelectedPayment(null)}
                  className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </main>
  );
}

// Reusable Statistic Card
function StatCard({
  title,
  value,
  icon,
  color,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
  color: "blue" | "green" | "amber" | "red";
}) {
  const colors = {
    blue: "bg-blue-50 text-blue-600",
    green: "bg-green-50 text-green-600",
    amber: "bg-amber-50 text-amber-600",
    red: "bg-red-50 text-red-600",
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-500">{title}</p>
          <h2 className="mt-2 text-3xl font-bold text-slate-900">
            {value.toLocaleString("en-BD")}
          </h2>
        </div>
        <div className={`rounded-lg p-3 ${colors[color]}`}>
          {icon}
        </div>
      </div>
    </div>
  );
}

// Reusable Details Row
function DetailRow({
  label,
  value,
  strong = false,
}: {
  label: string;
  value: string;
  strong?: boolean;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 py-1">
      <span className="text-sm text-slate-500">{label}</span>
      <span
        className={`break-all text-right text-sm ${
          strong
            ? "font-bold text-slate-900"
            : "font-medium text-slate-700"
        }`}
      >
        {value}
      </span>
    </div>
  );
}

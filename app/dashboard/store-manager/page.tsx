
"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";

import { authClient } from "@/lib/auth-client";
import { useJwt } from "@/providers/JwtProvider";

import { getMyStore } from "@/lib/store-api";
import type { Store as ManagerStore } from "@/lib/store-api";

import { getManagerProducts } from "@/lib/product-api";

import {
  getManagerOrders,
  getManagerSales,
  type ManagerOrder,
  type ManagerSalesReport,
} from "@/lib/order-api";

import {
  LayoutDashboard,
  Store as StoreIcon,
  Package,
  ShoppingBag,
  ChartNoAxesCombined,
  ArrowUpRight,
  ClipboardList,
  Truck,
  AlertTriangle,
  Loader2,
  Settings,
  Clock,
  MapPin,
  Phone,
  RefreshCw,
  DollarSign,
  BadgeCheck,
} from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

type DashboardProduct = {
  _id?: string;
  stock: number;
  isActive?: boolean;
};

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(amount || 0);

const statusStyles: Record<string, string> = {
  pending: "bg-amber-100 text-amber-700",
  confirmed: "bg-blue-100 text-blue-700",
  processing: "bg-indigo-100 text-indigo-700",
  shipped: "bg-purple-100 text-purple-700",
  out_for_delivery: "bg-cyan-100 text-cyan-700",
  delivered: "bg-emerald-100 text-emerald-700",
  cancelled: "bg-red-100 text-red-700",
};

const isUnauthorizedError = (error: unknown) => {
  if (!(error instanceof Error)) return false;

  return /401|unauthorized|access token|token expired|invalid token/i.test(
    error.message
  );
};

export default function StoreManagerDashboardPage() {
  const router = useRouter();

  const { data: session, isPending } = authClient.useSession();

  const {
    accessToken,
    isTokenLoading,
    refreshAccessToken,
  } = useJwt();

  const user = session?.user;

  const role =
    (user as typeof user & { role?: string })?.role || "customer";

  const [store, setStore] = useState<ManagerStore | null>(null);
  const [products, setProducts] = useState<DashboardProduct[]>([]);
  const [orders, setOrders] = useState<ManagerOrder[]>([]);
  const [sales, setSales] = useState<ManagerSalesReport | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  // =========================================
  // Authentication Protection
  // =========================================

  useEffect(() => {
    if (isPending) return;

    if (!session) {
      router.replace(
        "/sign-in?callbackURL=/dashboard/store-manager"
      );
      return;
    }

    if (role === "admin") {
      router.replace("/dashboard/admin");
      return;
    }

    if (role === "customer") {
      router.replace("/dashboard/customer");
    }
  }, [isPending, session, role, router]);

  // =========================================
  // Dashboard API Requests
  // =========================================

  const loadDashboard = useCallback(async () => {
    if (!accessToken) return;

    setLoading(true);
    setError("");

    try {
      const fetchDashboardData = (token: string) =>
        Promise.allSettled([
          getMyStore(token),
          getManagerProducts(token),
          getManagerOrders(token),
          getManagerSales(token),
        ]);

      let results = await fetchDashboardData(accessToken);

      // Retry with a new token if any request returns 401
      const hasUnauthorizedError = results.some(
        (result) =>
          result.status === "rejected" &&
          isUnauthorizedError(result.reason)
      );

      if (hasUnauthorizedError) {
        const newToken = await refreshAccessToken();

        if (!newToken) {
          router.replace(
            "/sign-in?callbackURL=/dashboard/store-manager"
          );
          return;
        }

        results = await fetchDashboardData(newToken);
      }

      const [
        storeResult,
        productResult,
        orderResult,
        salesResult,
      ] = results;

      const errors: string[] = [];

      if (storeResult.status === "fulfilled") {
        setStore(storeResult.value);
      } else {
        setStore(null);
        errors.push("Store information could not be loaded.");
      }

      if (productResult.status === "fulfilled") {
        setProducts(productResult.value);
      } else {
        setProducts([]);
        errors.push("Products could not be loaded.");
      }

      if (orderResult.status === "fulfilled") {
        setOrders(orderResult.value);
      } else {
        setOrders([]);
        errors.push("Orders could not be loaded.");
      }

      if (salesResult.status === "fulfilled") {
        setSales(salesResult.value);
      } else {
        setSales(null);
        errors.push("Sales report could not be loaded.");
      }

      const errorMessage = errors.join(" ");
      setError(errorMessage);

      if (errorMessage) {
        toast.error("Some dashboard information could not be loaded.");
      }
    } catch (error) {
      console.error("Store Manager Dashboard Error:", error);

      setError("Something went wrong while loading dashboard.");
      toast.error("Failed to load dashboard information.");
    } finally {
      setLoading(false);
    }
  }, [accessToken, refreshAccessToken, router]);

  // =========================================
  // Load Dashboard Effect
  // =========================================

  useEffect(() => {
    if (
      isPending ||
      !session ||
      role !== "store_manager" ||
      isTokenLoading ||
      !accessToken
    ) {
      return;
    }

    let cancelled = false;

    Promise.resolve().then(() => {
      if (!cancelled) {
        void loadDashboard();
      }
    });

    return () => {
      cancelled = true;
    };
  }, [
    isPending,
    session,
    role,
    isTokenLoading,
    accessToken,
    refreshKey,
    loadDashboard,
  ]);

  // =========================================
  // Refresh Dashboard
  // =========================================

  const handleRefresh = () => {
    if (loading) return;

    setError("");
    setLoading(true);
    setRefreshKey((previous) => previous + 1);

    toast.success("Refreshing dashboard...");
  };

  // =========================================
  // Loading / Authentication UI
  // =========================================

  if (
    isPending ||
    isTokenLoading ||
    !session ||
    role !== "store_manager"
  ) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center px-4">
        <div className="flex flex-col items-center gap-3 text-center">
          <Loader2 className="h-9 w-9 animate-spin text-green-600" />

          <p className="text-sm text-muted-foreground">
            Loading store dashboard...
          </p>
        </div>
      </div>
    );
  }

  const managerName = user?.name || "Store Manager";

  // =========================================
  // Dynamic Statistics
  // =========================================

  const activeProducts = products.filter(
    (product) => product.isActive === true
  );

  const lowStockProducts = activeProducts.filter(
    (product) => product.stock <= 5
  );

  const pendingOrders = orders.filter(
    (order) => order.orderStatus === "pending"
  );

  const processingOrders = orders.filter((order) =>
    ["confirmed", "processing", "shipped", "out_for_delivery"].includes(
      order.orderStatus
    )
  );

  const deliveredOrders = orders.filter(
    (order) => order.orderStatus === "delivered"
  );

  const stats = [
    {
      title: "Total Products",
      value: activeProducts.length.toString(),
      description: "Active products",
      icon: Package,
      href: "/dashboard/store-manager/products",
      color:
        "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
    },
    {
      title: "Total Orders",
      value: orders.length.toString(),
      description: "Orders received",
      icon: ShoppingBag,
      href: "/dashboard/store-manager/orders",
      color:
        "bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300",
    },
    {
      title: "Pending Orders",
      value: pendingOrders.length.toString(),
      description: "Awaiting action",
      icon: Clock,
      href: "/dashboard/store-manager/orders",
      color:
        "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
    },
    {
      title: "Low Stock",
      value: lowStockProducts.length.toString(),
      description: "5 or fewer items",
      icon: AlertTriangle,
      href: "/dashboard/store-manager/products",
      color:
        "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300",
    },
    {
      title: "Total Revenue",
      value: formatCurrency(sales?.summary.totalRevenue || 0),
      description: "Completed sales",
      icon: DollarSign,
      href: "/dashboard/store-manager/sales",
      color:
        "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
    },
  ];

  const quickActions = [
    {
      title: "Manage Products",
      description: "Add, edit and manage products.",
      icon: Package,
      href: "/dashboard/store-manager/products",
    },
    {
      title: "Manage Orders",
      description: "View and update customer orders.",
      icon: ClipboardList,
      href: "/dashboard/store-manager/orders",
    },
    {
      title: "Delivery Management",
      description: "Manage delivery progress.",
      icon: Truck,
      href: "/dashboard/store-manager/delivery",
    },
    {
      title: "Sales Report",
      description: "Review store sales performance.",
      icon: ChartNoAxesCombined,
      href: "/dashboard/store-manager/sales",
    },
    {
      title: "My Store",
      description: "View your assigned store.",
      icon: StoreIcon,
      href: "/dashboard/store-manager/my-store",
    },
  ];

  // =========================================
  // Dashboard UI
  // =========================================

  return (
    <div className="min-h-screen bg-muted/30">
      <div className="mx-auto w-full max-w-7xl space-y-6 px-3 py-5 sm:space-y-8 sm:px-5 sm:py-7 lg:px-8 lg:py-8">

        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <div className="mb-2 flex items-center gap-2 text-xs font-medium text-muted-foreground sm:text-sm">
              <LayoutDashboard className="h-4 w-4" />
              Store Manager Dashboard
            </div>

            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Store Overview
            </h1>

            <p className="mt-1 text-sm text-muted-foreground">
              Manage your store, products, orders and deliveries.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={handleRefresh}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-lg border bg-background px-3 py-2 text-sm font-medium transition hover:bg-accent disabled:cursor-not-allowed disabled:opacity-60"
            >
              <RefreshCw
                size={15}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>

            <Badge className="w-fit bg-green-100 px-3 py-2 text-green-700 hover:bg-green-100">
              <StoreIcon className="mr-1 h-3.5 w-3.5" />
              Store Manager
            </Badge>
          </div>
        </div>

        {/* Welcome Banner */}
        <Card className="overflow-hidden border-0 bg-linear-to-br from-green-800 via-green-700 to-emerald-500 text-white shadow-lg">
          <CardContent className="flex flex-col justify-between gap-5 p-5 sm:p-7 lg:flex-row lg:items-center lg:p-8">
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-green-100 sm:text-sm">
                Store Management Panel
              </p>

              <h2 className="mt-2 text-2xl font-bold sm:text-3xl lg:text-4xl">
                Welcome, {managerName}!
              </h2>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="text-sm text-green-100">
                  Assigned Store:
                </span>

                {loading && !store ? (
                  <span className="text-sm text-green-100">
                    Loading store...
                  </span>
                ) : store ? (
                  <>
                    <span className="wrap-break-word text-sm font-bold sm:text-base">
                      {store.name}
                    </span>

                    <Badge className="border border-white/20 bg-white/20 text-white hover:bg-white/20">
                      {store.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </>
                ) : (
                  <span className="text-sm text-red-100">
                    Store not available
                  </span>
                )}
              </div>

              <p className="mt-3 max-w-2xl text-sm leading-6 text-green-50">
                Manage your grocery store efficiently. Keep products
                updated, process orders, monitor inventory and track
                your store performance.
              </p>

              <Link
                href="/dashboard/store-manager/products"
                className="mt-5 inline-flex items-center rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-green-800 transition hover:bg-green-50"
              >
                Manage Products
                <ArrowUpRight className="ml-2 h-4 w-4" />
              </Link>
            </div>

            <div className="hidden shrink-0 rounded-2xl border border-white/10 bg-white/10 p-5 lg:block">
              <StoreIcon className="h-24 w-24 text-white/90" />
            </div>
          </CardContent>
        </Card>

        {/* API Error */}
        {error && (
          <Card className="border-amber-200 bg-amber-50 dark:border-amber-900 dark:bg-amber-950/20">
            <CardContent className="flex items-start gap-3 p-4">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />

              <div className="min-w-0">
                <p className="font-semibold text-amber-800 dark:text-amber-400">
                  Some dashboard information could not be loaded
                </p>

                <p className="mt-1 wrap-break-word text-sm text-amber-700 dark:text-amber-300">
                  {error}
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Statistics */}
        <section className="space-y-4">
          <div>
            <h2 className="text-lg font-bold sm:text-xl">
              Store Statistics
            </h2>

            <p className="text-sm text-muted-foreground">
              Your store activity at a glance.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <Link
                  key={stat.title}
                  href={stat.href}
                  className="group min-w-0"
                >
                  <Card className="h-full transition-all duration-300 hover:-translate-y-1 hover:border-green-500/50 hover:shadow-md">
                    <CardContent className="flex items-center justify-between gap-3 p-4 sm:p-5">
                      <div className="min-w-0 flex-1">
                        <p className="text-xs text-muted-foreground sm:text-sm">
                          {stat.title}
                        </p>

                        <h3 className="mt-2 wrap-break-word text-xl font-bold sm:text-2xl">
                          {stat.value}
                        </h3>

                        <p className="mt-1 text-xs leading-5 text-muted-foreground">
                          {stat.description}
                        </p>
                      </div>

                      <div className={`shrink-0 rounded-xl p-2.5 sm:p-3 ${stat.color}`}>
                        <Icon className="h-5 w-5 sm:h-6 sm:w-6" />
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Quick Actions */}
        <section className="space-y-4">
          <div>
            <h2 className="text-lg font-bold sm:text-xl">
              Store Management
            </h2>

            <p className="text-sm text-muted-foreground">
              Quickly access your store management tools.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {quickActions.map((action) => {
              const Icon = action.icon;

              return (
                <Link
                  key={action.title}
                  href={action.href}
                  className="group min-w-0"
                >
                  <Card className="h-full transition-all duration-300 hover:-translate-y-1 hover:border-green-500/50 hover:shadow-md">
                    <CardContent className="p-4 sm:p-5">
                      <div className="mb-4 flex items-center justify-between">
                        <div className="rounded-xl bg-green-100 p-2.5 text-green-700 dark:bg-green-950 dark:text-green-300">
                          <Icon className="h-5 w-5" />
                        </div>

                        <ArrowUpRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-green-600" />
                      </div>

                      <h3 className="font-semibold">
                        {action.title}
                      </h3>

                      <p className="mt-1 text-xs leading-5 text-muted-foreground sm:text-sm">
                        {action.description}
                      </p>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Order Management */}
        <section>
          <Card className="overflow-hidden">
            <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle className="text-base sm:text-lg">
                  Order Management
                </CardTitle>

                <CardDescription className="mt-1">
                  Manage customer orders and delivery progress.
                </CardDescription>
              </div>

              <Link
                href="/dashboard/store-manager/orders"
                className="inline-flex w-fit items-center rounded-lg border px-3 py-2 text-sm font-medium transition hover:bg-accent"
              >
                View Orders
                <ArrowUpRight className="ml-2 h-4 w-4" />
              </Link>
            </CardHeader>

            <Separator />

            <CardContent className="grid grid-cols-1 gap-3 py-5 min-[420px]:grid-cols-2 sm:grid-cols-3 sm:gap-4 sm:py-6">
              <div className="rounded-xl border bg-amber-50/50 p-4 dark:bg-amber-950/10">
                <div className="mb-3 flex items-center gap-2 text-amber-600">
                  <Clock className="h-5 w-5" />
                  <span className="text-sm font-medium">Pending</span>
                </div>

                <p className="text-2xl font-bold">
                  {pendingOrders.length}
                </p>

                <p className="mt-1 text-xs leading-5 text-muted-foreground">
                  Review new customer orders.
                </p>
              </div>

              <div className="rounded-xl border bg-blue-50/50 p-4 dark:bg-blue-950/10">
                <div className="mb-3 flex items-center gap-2 text-blue-600">
                  <Package className="h-5 w-5" />
                  <span className="text-sm font-medium">Processing</span>
                </div>

                <p className="text-2xl font-bold">
                  {processingOrders.length}
                </p>

                <p className="mt-1 text-xs leading-5 text-muted-foreground">
                  Prepare products and arrange delivery.
                </p>
              </div>

              <div className="rounded-xl border bg-green-50/50 p-4 dark:bg-green-950/10 min-[420px]:col-span-2 sm:col-span-1">
                <div className="mb-3 flex items-center gap-2 text-green-600">
                  <Truck className="h-5 w-5" />
                  <span className="text-sm font-medium">Delivered</span>
                </div>

                <p className="text-2xl font-bold">
                  {deliveredOrders.length}
                </p>

                <p className="mt-1 text-xs leading-5 text-muted-foreground">
                  Successfully completed orders.
                </p>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Recent Orders */}
        <section>
          <Card className="overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between gap-3">
              <div className="min-w-0">
                <CardTitle className="text-base sm:text-lg">
                  Recent Orders
                </CardTitle>

                <CardDescription className="mt-1">
                  Latest orders received by your store.
                </CardDescription>
              </div>

              <Link
                href="/dashboard/store-manager/orders"
                className="shrink-0 text-xs font-semibold text-green-700 hover:underline sm:text-sm"
              >
                View All
              </Link>
            </CardHeader>

            <Separator />

            <CardContent className="p-0">
              {loading && orders.length === 0 ? (
                <div className="flex items-center justify-center gap-2 p-8 text-sm text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Loading orders...
                </div>
              ) : orders.length === 0 ? (
                <div className="px-4 py-10 text-center">
                  <ShoppingBag className="mx-auto h-9 w-9 text-muted-foreground/40" />

                  <p className="mt-3 font-medium">No orders yet</p>

                  <p className="mt-1 text-sm text-muted-foreground">
                    Customer orders will appear here.
                  </p>
                </div>
              ) : (
                <div className="divide-y">
                  {orders.slice(0, 5).map((order) => (
                    <div
                      key={order._id}
                      className="flex flex-col gap-3 p-4 transition-colors hover:bg-muted/30 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0">
                        <p className="break-all text-sm font-semibold sm:text-base">
                          {order.orderNumber}
                        </p>

                        <p className="mt-1 text-xs text-muted-foreground">
                          {order.shippingAddress?.fullName || "Customer"}
                          {" · "}
                          {new Date(order.createdAt).toLocaleDateString("en-BD")}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
                        <span className="text-sm font-bold">
                          {formatCurrency(order.totalAmount)}
                        </span>

                        <Badge
                          className={
                            statusStyles[order.orderStatus] ||
                            "bg-gray-100 text-gray-600"
                          }
                        >
                          {order.orderStatus.replaceAll("_", " ")}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </section>

        {/* Store Information */}
        <section>
          <Card className="overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between gap-3">
              <div className="min-w-0">
                <CardTitle className="text-base sm:text-lg">
                  My Store Information
                </CardTitle>

                <CardDescription className="mt-1">
                  Your assigned store details.
                </CardDescription>
              </div>

              <Link
                href="/dashboard/store-manager/my-store"
                className="inline-flex shrink-0 items-center rounded-lg border px-3 py-2 text-xs font-medium transition hover:bg-accent sm:text-sm"
              >
                View Store
                <ArrowUpRight className="ml-2 h-4 w-4" />
              </Link>
            </CardHeader>

            <Separator />

            <CardContent className="grid grid-cols-1 gap-5 py-5 min-[420px]:grid-cols-2 sm:gap-6 sm:py-6 lg:grid-cols-3">
              <div className="flex min-w-0 items-start gap-3">
                <StoreIcon className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground" />

                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">
                    Assigned Store
                  </p>

                  <p className="mt-1 wrap-break-word text-sm font-medium">
                    {store?.name || "Not available"}
                  </p>
                </div>
              </div>

              <div className="flex min-w-0 items-start gap-3">
                <Settings className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground" />

                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">
                    Store Status
                  </p>

                  <p
                    className={`mt-1 text-sm font-medium ${
                      store?.isActive
                        ? "text-green-600"
                        : "text-red-600"
                    }`}
                  >
                    {store
                      ? store.isActive
                        ? "Active"
                        : "Inactive"
                      : "Unavailable"}
                  </p>
                </div>
              </div>

              <div className="flex min-w-0 items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground" />

                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">
                    Store Address
                  </p>

                  <p className="mt-1 wrap-break-word text-sm font-medium">
                    {store
                      ? `${store.address.street}, ${store.address.city}, ${store.address.country}`
                      : "Not available"}
                  </p>
                </div>
              </div>

              <div className="flex min-w-0 items-start gap-3">
                <Phone className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground" />

                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">
                    Store Phone
                  </p>

                  <p className="mt-1 wrap-break-word text-sm font-medium">
                    {store?.phone || "Not available"}
                  </p>
                </div>
              </div>

              <div className="flex min-w-0 items-start gap-3">
                <Package className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground" />

                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">
                    Manager Name
                  </p>

                  <p className="mt-1 wrap-break-word text-sm font-medium">
                    {managerName}
                  </p>
                </div>
              </div>

              <div className="flex min-w-0 items-start gap-3">
                <Phone className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground" />

                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">
                    Email Address
                  </p>

                  <p className="mt-1 break-all text-sm font-medium">
                    {user?.email || "Not available"}
                  </p>
                </div>
              </div>

              <div className="flex min-w-0 items-start gap-3">
                <BadgeCheck className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground" />

                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">
                    Account Role
                  </p>

                  <p className="mt-1 text-sm font-medium">
                    Store Manager
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Footer */}
        <div className="border-t py-5 text-center text-xs text-muted-foreground">
          GreenBasket Store Management Dashboard
        </div>
      </div>
    </div>
  );
}

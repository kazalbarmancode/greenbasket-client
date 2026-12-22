
"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import { authClient } from "@/lib/auth-client";
import { useJwt } from "@/providers/JwtProvider";

import {
  getMyOrders,
  getMyOrderCount,
  type CustomerOrder,
} from "@/lib/order-api";

import {
  LayoutDashboard,
  ShoppingBag,
  Heart,
  ShoppingCart,
  CreditCard,
  User,
  Package,
  ArrowUpRight,
  Clock,
  MapPin,
  Loader2,
  AlertCircle,
  Leaf,
  RefreshCw,
  Phone,
  Pencil,
} from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface DashboardProfile {
  name?: string;
  email?: string;
  phoneNumber?: string;
  image?: string;
  role?: string;
}

interface WishlistResponse {
  success?: boolean;
  data?: unknown;
  wishlist?: unknown;
  items?: unknown;
}

const fetchCustomerDashboardData = async (
  accessToken: string
) => {
  const [orderData, orderCount] = await Promise.all([
    getMyOrders(accessToken),
    getMyOrderCount(accessToken),
  ]);

  return {
    orders: orderData,
    totalOrders: orderCount,
  };
};

const getWishlistCount = (data: WishlistResponse): number => {
  const result = data.data ?? data.wishlist ?? data.items;

  if (Array.isArray(result)) {
    return result.length;
  }

  if (result && typeof result === "object") {
    const wishlist = result as {
      items?: unknown[];
      products?: unknown[];
      totalItems?: number;
      count?: number;
    };

    if (typeof wishlist.totalItems === "number") {
      return wishlist.totalItems;
    }

    if (typeof wishlist.count === "number") {
      return wishlist.count;
    }

    if (Array.isArray(wishlist.items)) {
      return wishlist.items.length;
    }

    if (Array.isArray(wishlist.products)) {
      return wishlist.products.length;
    }
  }

  return 0;
};

const formatStatus = (status?: string) => {
  if (!status) return "Unknown";

  return status.replaceAll("_", " ");
};

const getPaymentBadgeClass = (status?: string) => {
  switch (status) {
    case "paid":
      return "border-green-200 bg-green-100 text-green-700";

    case "pending":
      return "border-amber-200 bg-amber-100 text-amber-700";

    case "failed":
      return "border-red-200 bg-red-100 text-red-700";

    case "refunded":
      return "border-blue-200 bg-blue-100 text-blue-700";

    default:
      return "border-gray-200 bg-gray-100 text-gray-700";
  }
};

export default function CustomerDashboardPage() {
  const router = useRouter();

  const { data: session, isPending } = authClient.useSession();

  const {
    accessToken,
    isTokenLoading,
  } = useJwt();

  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [totalOrders, setTotalOrders] = useState(0);

  const [cartCount, setCartCount] = useState(0);
  const [wishlistCount, setWishlistCount] = useState(0);

  const [profile, setProfile] = useState<DashboardProfile | null>(null);

  const [ordersLoading, setOrdersLoading] = useState(true);
  const [dashboardLoading, setDashboardLoading] = useState(true);

  const [ordersError, setOrdersError] = useState("");
  const [dashboardError, setDashboardError] = useState("");

  const user = session?.user;

  const role =
    (
      user as
        | (typeof user & { role?: string })
        | undefined
    )?.role || "customer";

  // Authentication and role protection
  useEffect(() => {
    if (isPending) return;

    if (!session) {
      router.replace("/signIn?callbackURL=/dashboard/customer");
      return;
    }

    if (role === "admin") {
      router.replace("/dashboard/admin");
    } else if (role === "store_manager") {
      router.replace("/dashboard/store-manager");
    }
  }, [isPending, session, role, router]);

  // Load customer orders using JWT
  const loadOrders = useCallback(async () => {
    if (!accessToken) return;

    try {
      setOrdersLoading(true);
      setOrdersError("");

      const data = await fetchCustomerDashboardData(accessToken);

      setOrders(data.orders);
      setTotalOrders(data.totalOrders);
    } catch (error) {
      setOrdersError(
        error instanceof Error
          ? error.message
          : "Failed to load orders."
      );
    } finally {
      setOrdersLoading(false);
    }
  }, [accessToken]);

  // Load profile, cart and wishlist
  const loadDashboardDetails = useCallback(async () => {
    try {
      setDashboardLoading(true);
      setDashboardError("");

      const [profileResponse, cartResponse, wishlistResponse] =
        await Promise.allSettled([
          fetch(`${API_URL}/api/users/me`, {
            credentials: "include",
            cache: "no-store",
          }),

          fetch(`${API_URL}/api/cart/count`, {
            credentials: "include",
            cache: "no-store",
          }),

          fetch(`${API_URL}/api/wishlist`, {
            credentials: "include",
            cache: "no-store",
          }),
        ]);

      let hasError = false;

      // Profile
      if (profileResponse.status === "fulfilled") {
        const response = profileResponse.value;

        if (response.ok) {
          const data = await response.json();
          setProfile(data.user || null);
        } else {
          hasError = true;
        }
      } else {
        hasError = true;
      }

      // Cart
      if (cartResponse.status === "fulfilled") {
        const response = cartResponse.value;

        if (response.ok) {
          const data = await response.json();

          setCartCount(
            Number(data?.data?.totalItems ?? 0)
          );
        } else {
          hasError = true;
        }
      } else {
        hasError = true;
      }

      // Wishlist
      if (wishlistResponse.status === "fulfilled") {
        const response = wishlistResponse.value;

        if (response.ok) {
          const data: WishlistResponse =
            await response.json();

          setWishlistCount(getWishlistCount(data));
        } else {
          hasError = true;
        }
      } else {
        hasError = true;
      }

      if (hasError) {
        setDashboardError(
          "Some dashboard information could not be loaded."
        );
      }
    } catch (error) {
      setDashboardError(
        error instanceof Error
          ? error.message
          : "Failed to load dashboard information."
      );
    } finally {
      setDashboardLoading(false);
    }
  }, []);

  // Initial dashboard loading
  useEffect(() => {
    if (
      isPending ||
      !session ||
      role !== "customer" ||
      isTokenLoading ||
      !accessToken
    ) {
      return;
    }

    const timer = window.setTimeout(() => {
      void loadOrders();
      void loadDashboardDetails();
    }, 0);

    return () => {
      window.clearTimeout(timer);
    };
  }, [
    isPending,
    session,
    role,
    isTokenLoading,
    accessToken,
    loadOrders,
    loadDashboardDetails,
  ]);

  // Listen for cart updates
  useEffect(() => {
    const handleCartUpdate = () => {
      void loadDashboardDetails();
    };

    window.addEventListener("cart-updated", handleCartUpdate);

    return () => {
      window.removeEventListener(
        "cart-updated",
        handleCartUpdate
      );
    };
  }, [loadDashboardDetails]);

  // Refresh dashboard
  const handleRetry = useCallback(() => {
    void loadOrders();
    void loadDashboardDetails();
  }, [loadOrders, loadDashboardDetails]);

  // Loading and authentication state
  if (
    isPending ||
    !session ||
    role !== "customer" ||
    isTokenLoading
  ) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-green-600" />

          <p className="text-sm text-muted-foreground">
            Loading your dashboard...
          </p>
        </div>
      </div>
    );
  }

  const displayName =
    profile?.name || user?.name || "Customer";

  const email =
    profile?.email || user?.email || "";

  const phoneNumber =
    profile?.phoneNumber || "Not provided";

  const profileImage =
    profile?.image || "";

  const firstLetter =
    displayName.charAt(0).toUpperCase() || "U";

  // Count completed payments
  const paidOrders = orders.filter(
    (order) => order.paymentStatus === "paid"
  ).length;

  // Dashboard statistics
  const stats = [
    {
      title: "Total Orders",
      value: ordersLoading ? "..." : String(totalOrders),
      description: "Your total orders",
      icon: ShoppingBag,
      href: "/dashboard/customer/my-orders",
    },
    {
      title: "Wishlist",
      value: dashboardLoading ? "..." : String(wishlistCount),
      description: "Saved products",
      icon: Heart,
      href: "/dashboard/customer/wishlist",
    },
    {
      title: "Cart Items",
      value: dashboardLoading ? "..." : String(cartCount),
      description: "Items in your cart",
      icon: ShoppingCart,
      href: "/dashboard/customer/cart",
    },
    {
      title: "Payments",
      value: ordersLoading ? "..." : String(paidOrders),
      description: "Completed payments",
      icon: CreditCard,
      href: "/dashboard/customer/my-orders",
    },
  ];

  const quickActions = [
    {
      title: "My Orders",
      description: "View and track your orders",
      icon: Package,
      href: "/dashboard/customer/my-orders",
    },
    {
      title: "My Wishlist",
      description: "View your saved products",
      icon: Heart,
      href: "/dashboard/customer/wishlist",
    },
    {
      title: "Shopping Cart",
      description: "Manage your cart items",
      icon: ShoppingCart,
      href: "/dashboard/customer/cart",
    },
    {
      title: "My Profile",
      description: "Manage your account",
      icon: User,
      href: "/dashboard/customer/profile",
    },
  ];

  return (
    <div className="min-h-screen bg-muted/30">
      <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">

        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm text-muted-foreground">
              <LayoutDashboard className="h-4 w-4" />
              Customer Dashboard
            </div>

            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              My Dashboard
            </h1>

            <p className="mt-1 text-sm text-muted-foreground">
              Manage your orders, wishlist and account.
            </p>
          </div>

          <Badge className="w-fit bg-green-100 px-3 py-1 text-green-700 hover:bg-green-100">
            <Leaf className="mr-1 h-3.5 w-3.5" />
            Customer Account
          </Badge>
        </div>

        {/* Welcome Banner */}
        <Card className="overflow-hidden border-none bg-linear-to-r from-green-700 via-green-600 to-emerald-500 text-white shadow-lg">
          <CardContent className="flex flex-col justify-between gap-6 p-6 sm:flex-row sm:items-center sm:p-8">
            <div>
              <p className="text-sm font-medium text-green-100">
                Welcome back!
              </p>

              <h2 className="mt-2 text-2xl font-bold sm:text-3xl">
                Hello, {displayName}!
              </h2>

              <p className="mt-2 max-w-xl text-sm leading-6 text-green-50">
                Fresh groceries are waiting for you. Explore our
                products and enjoy convenient shopping with GreenBasket.
              </p>

              <Button
                className="mt-5 bg-white text-green-700 hover:bg-green-50"
                onClick={() => router.push("/shop")}
              >
                Start Shopping
                <ArrowUpRight className="ml-2 h-4 w-4" />
              </Button>
            </div>

            <div className="hidden rounded-2xl bg-white/10 p-6 sm:block">
              <ShoppingBag className="h-24 w-24 text-white/80" />
            </div>
          </CardContent>
        </Card>

        {/* Dashboard Error */}
        {dashboardError && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
            <span>{dashboardError}</span>

            <Button
              variant="outline"
              size="sm"
              onClick={handleRetry}
            >
              <RefreshCw className="mr-2 h-4 w-4" />
              Refresh
            </Button>
          </div>
        )}

        {/* Statistics */}
        <section>
          <div className="mb-4">
            <h2 className="text-xl font-semibold">
              Overview
            </h2>

            <p className="text-sm text-muted-foreground">
              Your shopping activity at a glance.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <Link
                  key={stat.title}
                  href={stat.href}
                  className="group"
                >
                  <Card className="h-full transition-all duration-300 hover:-translate-y-1 hover:border-green-500/50 hover:shadow-md">
                    <CardContent className="flex items-center justify-between p-5">
                      <div>
                        <p className="text-sm text-muted-foreground">
                          {stat.title}
                        </p>

                        <h3 className="mt-2 text-2xl font-bold">
                          {stat.value}
                        </h3>

                        <p className="mt-1 text-xs text-muted-foreground">
                          {stat.description}
                        </p>
                      </div>

                      <div className="rounded-xl bg-green-100 p-3 text-green-700 transition-colors group-hover:bg-green-600 group-hover:text-white">
                        <Icon className="h-6 w-6" />
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Quick Actions */}
        <section>
          <div className="mb-4">
            <h2 className="text-xl font-semibold">
              Quick Actions
            </h2>

            <p className="text-sm text-muted-foreground">
              Quickly access your important pages.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {quickActions.map((action) => {
              const Icon = action.icon;

              return (
                <Link
                  key={action.title}
                  href={action.href}
                  className="group"
                >
                  <Card className="h-full transition-all duration-300 hover:-translate-y-1 hover:border-green-500/50 hover:shadow-md">
                    <CardContent className="p-5">
                      <div className="mb-4 flex items-center justify-between">
                        <div className="rounded-lg bg-green-100 p-3 text-green-700">
                          <Icon className="h-5 w-5" />
                        </div>

                        <ArrowUpRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-green-600" />
                      </div>

                      <h3 className="font-semibold">
                        {action.title}
                      </h3>

                      <p className="mt-1 text-sm text-muted-foreground">
                        {action.description}
                      </p>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Recent Orders */}
        <section>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-3">
              <div>
                <CardTitle>
                  Recent Orders
                </CardTitle>

                <CardDescription>
                  Your latest shopping orders.
                </CardDescription>
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  router.push("/dashboard/customer/my-orders")
                }
              >
                View All
                <ArrowUpRight className="ml-2 h-4 w-4" />
              </Button>
            </CardHeader>

            <Separator />

            <CardContent className="py-6">
              {ordersLoading ? (
                <div className="flex items-center justify-center gap-2 py-8 text-sm text-muted-foreground">
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Loading orders...
                </div>
              ) : ordersError ? (
                <div className="flex flex-col items-center gap-3 py-8 text-center">
                  <AlertCircle className="h-8 w-8 text-red-500" />

                  <p className="text-sm text-red-500">
                    {ordersError}
                  </p>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleRetry}
                  >
                    <RefreshCw className="mr-2 h-4 w-4" />
                    Try Again
                  </Button>
                </div>
              ) : orders.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <div className="rounded-full bg-muted p-4">
                    <ShoppingBag className="h-8 w-8 text-muted-foreground" />
                  </div>

                  <h3 className="mt-4 font-semibold">
                    No orders yet
                  </h3>

                  <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                    You have not placed any orders yet. Start shopping
                    to see your orders here.
                  </p>

                  <Button
                    className="mt-5 bg-green-600 hover:bg-green-700"
                    onClick={() => router.push("/shop")}
                  >
                    Explore Products
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {orders.slice(0, 5).map((order) => (
                    <div
                      key={order._id}
                      className="flex flex-col justify-between gap-3 rounded-xl border p-4 transition-colors hover:bg-muted/30 sm:flex-row sm:items-center"
                    >
                      <div>
                        <p className="font-semibold">
                          {order.orderNumber}
                        </p>

                        <p className="mt-1 text-xs text-muted-foreground">
                          {new Date(
                            order.createdAt
                          ).toLocaleDateString("en-BD")}
                        </p>
                      </div>

                      <div className="flex items-center justify-between gap-4 sm:justify-end">
                        <div>
                          <p className="font-semibold">
                            ৳{order.totalAmount.toLocaleString()}
                          </p>

                          <div className="mt-2 flex flex-wrap gap-2">
                            <Badge
                              variant="outline"
                              className="capitalize"
                            >
                              {formatStatus(order.orderStatus)}
                            </Badge>

                            <Badge
                              variant="outline"
                              className={`capitalize ${getPaymentBadgeClass(
                                order.paymentStatus
                              )}`}
                            >
                              Payment: {formatStatus(order.paymentStatus)}
                            </Badge>
                          </div>
                        </div>

                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() =>
                            router.push(
                              `/dashboard/customer/my-orders/${order._id}`
                            )
                          }
                        >
                          Details
                          <ArrowUpRight className="ml-1 h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </section>

        {/* Account Information */}
        <section>
          <Card>
            <CardHeader>
              <CardTitle>
                Account Information
              </CardTitle>

              <CardDescription>
                Your personal account details.
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-5">
              <div className="flex items-center gap-4">
                <Avatar className="h-14 w-14">
                  {profileImage && (
                    <AvatarImage
                      src={profileImage}
                      alt={displayName}
                    />
                  )}

                  <AvatarFallback className="bg-green-100 text-lg font-bold text-green-700">
                    {firstLetter}
                  </AvatarFallback>
                </Avatar>

                <div>
                  <h3 className="font-semibold">
                    {displayName}
                  </h3>

                  <p className="text-sm text-muted-foreground">
                    {email}
                  </p>
                </div>
              </div>

              <Separator />

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="flex items-center gap-3">
                  <User className="h-5 w-5 text-muted-foreground" />

                  <div>
                    <p className="text-xs text-muted-foreground">
                      Full Name
                    </p>

                    <p className="text-sm font-medium">
                      {displayName}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <CreditCard className="h-5 w-5 text-muted-foreground" />

                  <div>
                    <p className="text-xs text-muted-foreground">
                      Email Address
                    </p>

                    <p className="break-all text-sm font-medium">
                      {email}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Phone className="h-5 w-5 text-muted-foreground" />

                  <div>
                    <p className="text-xs text-muted-foreground">
                      Phone Number
                    </p>

                    <p className="text-sm font-medium">
                      {phoneNumber}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Clock className="h-5 w-5 text-muted-foreground" />

                  <div>
                    <p className="text-xs text-muted-foreground">
                      Account Status
                    </p>

                    <p className="text-sm font-medium text-green-600">
                      Active
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <MapPin className="h-5 w-5 text-muted-foreground" />

                  <div>
                    <p className="text-xs text-muted-foreground">
                      Account Type
                    </p>

                    <p className="text-sm font-medium capitalize">
                      {profile?.role || role}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <Button
                  variant="outline"
                  onClick={() =>
                    router.push("/dashboard/customer/profile")
                  }
                >
                  <Pencil className="mr-2 h-4 w-4" />
                  Edit Profile
                </Button>

                <Button
                  variant="ghost"
                  onClick={handleRetry}
                  disabled={dashboardLoading || ordersLoading}
                >
                  <RefreshCw className="mr-2 h-4 w-4" />
                  Refresh Dashboard
                </Button>
              </div>
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  );
}

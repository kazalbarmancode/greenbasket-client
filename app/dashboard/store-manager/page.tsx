
"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import { authClient } from "@/lib/auth-client";

import {
  LayoutDashboard,
  Store,
  Package,
  ShoppingBag,
  Boxes,
  ChartNoAxesCombined,
  ArrowUpRight,
  Plus,
  ClipboardList,
  Truck,
  AlertTriangle,
  Loader2,
  Settings,
  Clock,
} from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

export default function StoreManagerDashboardPage() {
  const router = useRouter();

  const { data: session, isPending } = authClient.useSession();

  const user = session?.user;

  const role = (
    user as typeof user & {
      role?: string;
    }
  )?.role || "customer";

  // Authentication and role protection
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
    } else if (role === "customer") {
      router.replace("/dashboard/customer");
    }
  }, [isPending, session, role, router]);

  if (isPending || !session || role !== "store_manager") {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-green-600" />
          <p className="text-sm text-muted-foreground">
            Loading store dashboard...
          </p>
        </div>
      </div>
    );
  }

  const managerName = user?.name || "Store Manager";

  const stats = [
    {
      title: "Total Products",
      value: "0",
      description: "Products in your store",
      icon: Package,
      href: "/dashboard/store-manager/products",
      color: "bg-blue-100 text-blue-700",
    },
    {
      title: "Total Orders",
      value: "0",
      description: "Orders received",
      icon: ShoppingBag,
      href: "/dashboard/store-manager/orders",
      color: "bg-purple-100 text-purple-700",
    },
    {
      title: "Pending Orders",
      value: "0",
      description: "Orders awaiting action",
      icon: Clock,
      href: "/dashboard/store-manager/orders",
      color: "bg-amber-100 text-amber-700",
    },
    {
      title: "Low Stock Products",
      value: "0",
      description: "Products need restocking",
      icon: AlertTriangle,
      href: "/dashboard/store-manager/inventory",
      color: "bg-red-100 text-red-700",
    },
  ];

  const quickActions = [
    {
      title: "Manage Products",
      description: "Add, edit and manage your products.",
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
      title: "Inventory",
      description: "Monitor product stock and availability.",
      icon: Boxes,
      href: "/dashboard/store-manager/inventory",
    },
    {
      title: "Sales Analytics",
      description: "Review your store sales performance.",
      icon: ChartNoAxesCombined,
      href: "/dashboard/store-manager/analytics",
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
              Store Manager Dashboard
            </div>

            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Store Overview
            </h1>

            <p className="mt-1 text-sm text-muted-foreground">
              Manage your store, products, orders and inventory.
            </p>
          </div>

          <Badge className="w-fit bg-green-100 px-3 py-1 text-green-700 hover:bg-green-100">
            <Store className="mr-1 h-3.5 w-3.5" />
            Store Manager
          </Badge>
        </div>

        {/* Welcome Banner */}
        <Card className="overflow-hidden border-none bg-linear-to-r from-green-700 via-green-600 to-emerald-500 text-white shadow-lg">
          <CardContent className="flex flex-col justify-between gap-6 p-6 sm:flex-row sm:items-center sm:p-8">
            <div>
              <p className="text-sm font-medium text-green-100">
                Store Management Panel
              </p>

              <h2 className="mt-2 text-2xl font-bold sm:text-3xl">
                Welcome, {managerName}!
              </h2>

              <p className="mt-2 max-w-xl text-sm leading-6 text-green-50">
                Manage your grocery store efficiently. Keep your
                products updated, process customer orders and
                monitor your inventory.
              </p>

              <Button
                className="mt-5 bg-white text-green-700 hover:bg-green-50"
              >
                <Link href="/dashboard/store-manager/products">
                  Manage Products
                  <ArrowUpRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>

            <div className="hidden rounded-2xl bg-white/10 p-6 sm:block">
              <Store className="h-24 w-24 text-white/80" />
            </div>
          </CardContent>
        </Card>

        {/* Statistics */}
        <section>
          <div className="mb-4">
            <h2 className="text-xl font-semibold">
              Store Statistics
            </h2>

            <p className="text-sm text-muted-foreground">
              Your store activity at a glance.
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

                      <div className={`rounded-xl p-3 ${stat.color}`}>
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
              Store Management
            </h2>

            <p className="text-sm text-muted-foreground">
              Quickly access your store management tools.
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

        {/* Order Management */}
        <section>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-3">
              <div>
                <CardTitle>Order Management</CardTitle>
                <CardDescription>
                  Manage customer orders and delivery progress.
                </CardDescription>
              </div>

              <Button  variant="outline" size="sm">
                <Link href="/dashboard/store-manager/orders">
                  View Orders
                  <ArrowUpRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </CardHeader>

            <Separator />

            <CardContent className="grid gap-4 py-6 sm:grid-cols-3">
              <div className="rounded-xl border p-4">
                <div className="mb-3 flex items-center gap-2 text-amber-600">
                  <Clock className="h-5 w-5" />
                  <span className="text-sm font-medium">
                    Pending
                  </span>
                </div>

                <p className="text-sm text-muted-foreground">
                  Review new customer orders.
                </p>
              </div>

              <div className="rounded-xl border p-4">
                <div className="mb-3 flex items-center gap-2 text-blue-600">
                  <Package className="h-5 w-5" />
                  <span className="text-sm font-medium">
                    Processing
                  </span>
                </div>

                <p className="text-sm text-muted-foreground">
                  Prepare products for delivery.
                </p>
              </div>

              <div className="rounded-xl border p-4">
                <div className="mb-3 flex items-center gap-2 text-green-600">
                  <Truck className="h-5 w-5" />
                  <span className="text-sm font-medium">
                    Delivery
                  </span>
                </div>

                <p className="text-sm text-muted-foreground">
                  Update delivery progress.
                </p>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Store Tools */}
        <section>
          <Card>
            <CardHeader>
              <CardTitle>Store Tools</CardTitle>
              <CardDescription>
                Useful shortcuts for your daily store operations.
              </CardDescription>
            </CardHeader>

            <CardContent className="grid gap-3 sm:grid-cols-2">
              <Link
                href="/dashboard/store-manager/products"
                className="flex items-center gap-3 rounded-xl border p-4 transition-colors hover:border-green-500/50 hover:bg-green-50/50"
              >
                <div className="rounded-lg bg-green-100 p-3 text-green-700">
                  <Plus className="h-5 w-5" />
                </div>

                <div className="flex-1">
                  <p className="font-semibold">Add New Product</p>
                  <p className="text-xs text-muted-foreground">
                    Add a grocery product to your store.
                  </p>
                </div>

                <ArrowUpRight className="h-4 w-4 text-muted-foreground" />
              </Link>

              <Link
                href="/dashboard/store-manager/inventory"
                className="flex items-center gap-3 rounded-xl border p-4 transition-colors hover:border-green-500/50 hover:bg-green-50/50"
              >
                <div className="rounded-lg bg-amber-100 p-3 text-amber-700">
                  <Boxes className="h-5 w-5" />
                </div>

                <div className="flex-1">
                  <p className="font-semibold">Check Inventory</p>
                  <p className="text-xs text-muted-foreground">
                    Review stock and availability.
                  </p>
                </div>

                <ArrowUpRight className="h-4 w-4 text-muted-foreground" />
              </Link>

              <Link
                href="/dashboard/store-manager/analytics"
                className="flex items-center gap-3 rounded-xl border p-4 transition-colors hover:border-green-500/50 hover:bg-green-50/50"
              >
                <div className="rounded-lg bg-blue-100 p-3 text-blue-700">
                  <ChartNoAxesCombined className="h-5 w-5" />
                </div>

                <div className="flex-1">
                  <p className="font-semibold">Sales Analytics</p>
                  <p className="text-xs text-muted-foreground">
                    Review store sales performance.
                  </p>
                </div>

                <ArrowUpRight className="h-4 w-4 text-muted-foreground" />
              </Link>

              <Link
                href="/dashboard/store-manager/orders"
                className="flex items-center gap-3 rounded-xl border p-4 transition-colors hover:border-green-500/50 hover:bg-green-50/50"
              >
                <div className="rounded-lg bg-purple-100 p-3 text-purple-700">
                  <ClipboardList className="h-5 w-5" />
                </div>

                <div className="flex-1">
                  <p className="font-semibold">Order Management</p>
                  <p className="text-xs text-muted-foreground">
                    Manage incoming customer orders.
                  </p>
                </div>

                <ArrowUpRight className="h-4 w-4 text-muted-foreground" />
              </Link>
            </CardContent>
          </Card>
        </section>

        {/* Account Information */}
        <section>
          <Card>
            <CardHeader>
              <CardTitle>Manager Information</CardTitle>
              <CardDescription>
                Your store manager account details.
              </CardDescription>
            </CardHeader>

            <CardContent className="grid gap-5 sm:grid-cols-2">
              <div className="flex items-center gap-3">
                <Store className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">
                    Account Role
                  </p>
                  <p className="text-sm font-medium">
                    Store Manager
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Settings className="h-5 w-5 text-muted-foreground" />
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
                <Package className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">
                    Manager Name
                  </p>
                  <p className="text-sm font-medium">
                    {managerName}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Store className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">
                    Email Address
                  </p>
                  <p className="text-sm font-medium">
                    {user?.email}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

      </div>
    </div>
  );
}

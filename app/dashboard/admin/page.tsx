"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";

import { authClient } from "@/lib/auth-client";
import { useJwt } from "@/providers/JwtProvider";

import {
  LayoutDashboard,
  Users,
  ShoppingBag,
  Package,
  Store,
  Tags,
  CreditCard,
  Truck,
  UserCog,
  ArrowUpRight,
  ShieldCheck,
  Loader2,
  Settings,
} from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

type UserRole = "admin" | "store_manager" | "customer";

const managementItems = [
  {
    title: "User Management",
    description: "View and manage customer accounts and users.",
    icon: Users,
    href: "/dashboard/admin/users",
    color: "bg-blue-100 text-blue-700",
  },
  {
    title: "Product Management",
    description: "Manage grocery products, prices and stock.",
    icon: Package,
    href: "/dashboard/admin/products",
    color: "bg-purple-100 text-purple-700",
  },
  {
    title: "Category Management",
    description: "Create, update and manage product categories.",
    icon: Tags,
    href: "/dashboard/admin/categories",
    color: "bg-amber-100 text-amber-700",
  },
  {
    title: "Order Management",
    description: "View and manage all customer orders.",
    icon: ShoppingBag,
    href: "/dashboard/admin/orders",
    color: "bg-green-100 text-green-700",
  },
  {
    title: "Store Management",
    description: "Manage stores and their information.",
    icon: Store,
    href: "/dashboard/admin/stores",
    color: "bg-cyan-100 text-cyan-700",
  },
  {
    title: "Store Manager Applications",
    description: "Review and approve manager applications.",
    icon: UserCog,
    href: "/dashboard/admin/store-managers",
    color: "bg-indigo-100 text-indigo-700",
  },
  {
    title: "Payment Management",
    description: "Monitor transactions and payment statuses.",
    icon: CreditCard,
    href: "/dashboard/admin/payments",
    color: "bg-pink-100 text-pink-700",
  },
  {
    title: "Delivery Management",
    description: "Monitor delivery and order fulfillment.",
    icon: Truck,
    href: "/dashboard/admin/deliveries",
    color: "bg-orange-100 text-orange-700",
  },
];

export default function AdminDashboardPage() {
  const router = useRouter();

  const { data: session, isPending } = authClient.useSession();

  const {
    accessToken,
    isTokenLoading,
  } = useJwt();

  const user = session?.user;

  const role = (
    user as typeof user & { role?: UserRole }
  )?.role;

  useEffect(() => {
    if (isPending || isTokenLoading) return;

    if (!session?.user || !accessToken) {
      toast.error("Please login to access the admin dashboard.");

      router.replace(
        "/sign-in?callbackURL=/dashboard/admin"
      );
      return;
    }

    if (role === "customer") {
      toast.error("Admin access required.");
      router.replace("/dashboard");
      return;
    }

    if (role === "store_manager") {
      toast.error("You do not have admin permission.");
      router.replace("/dashboard/store-manager");
      return;
    }

    if (role !== "admin") {
      toast.error("Unauthorized access.");
      router.replace("/");
    }
  }, [
    isPending,
    isTokenLoading,
    session,
    accessToken,
    role,
    router,
  ]);

  if (
    isPending ||
    isTokenLoading ||
    !session?.user ||
    !accessToken ||
    role !== "admin"
  ) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-green-600" />

          <p className="text-sm text-muted-foreground">
            Verifying admin access...
          </p>
        </div>
      </div>
    );
  }

  const firstLetter =
    user?.name?.charAt(0).toUpperCase() || "A";

  return (
    <div className="min-h-screen bg-muted/30">
      <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">

        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm text-muted-foreground">
              <LayoutDashboard className="h-4 w-4" />
              Admin Dashboard
            </div>

            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Dashboard Overview
            </h1>

            <p className="mt-1 text-sm text-muted-foreground">
              Manage your GreenBasket marketplace from one place.
            </p>
          </div>

          <Badge className="w-fit bg-green-100 px-3 py-1 text-green-700 hover:bg-green-100">
            <ShieldCheck className="mr-2 h-4 w-4" />
            Administrator
          </Badge>
        </div>

        {/* Welcome Section */}
        <Card className="overflow-hidden border-none bg-linear-to-r from-green-700 to-emerald-500 text-white shadow-md">
          <CardContent className="flex flex-col justify-between gap-6 p-6 sm:flex-row sm:items-center sm:p-8">
            <div>
              <p className="text-sm text-green-100">
                Welcome to GreenBasket Admin Panel
              </p>

              <h2 className="mt-2 text-2xl font-bold sm:text-3xl">
                Hello, {user?.name || "Admin"}!
              </h2>

              <p className="mt-2 max-w-xl text-sm text-green-50">
                Manage products, categories, stores, customers,
                orders and payments efficiently.
              </p>
            </div>

            <div className="hidden sm:block">
              <ShieldCheck className="h-28 w-28 text-white/30" />
            </div>
          </CardContent>
        </Card>

        {/* Dashboard Information */}
        <section>
          <div className="mb-4">
            <h2 className="text-xl font-semibold">
              Marketplace Management
            </h2>

            <p className="text-sm text-muted-foreground">
              Access the main management areas of your marketplace.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardContent className="flex items-center gap-4 p-5">
                <div className="rounded-xl bg-blue-100 p-3 text-blue-700">
                  <Users className="h-6 w-6" />
                </div>

                <div>
                  <p className="text-sm text-muted-foreground">
                    User Accounts
                  </p>

                  <p className="font-semibold">
                    User Management
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="flex items-center gap-4 p-5">
                <div className="rounded-xl bg-purple-100 p-3 text-purple-700">
                  <Package className="h-6 w-6" />
                </div>

                <div>
                  <p className="text-sm text-muted-foreground">
                    Marketplace
                  </p>

                  <p className="font-semibold">
                    Product Management
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="flex items-center gap-4 p-5">
                <div className="rounded-xl bg-green-100 p-3 text-green-700">
                  <ShoppingBag className="h-6 w-6" />
                </div>

                <div>
                  <p className="text-sm text-muted-foreground">
                    Marketplace
                  </p>

                  <p className="font-semibold">
                    Order Management
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="flex items-center gap-4 p-5">
                <div className="rounded-xl bg-amber-100 p-3 text-amber-700">
                  <Store className="h-6 w-6" />
                </div>

                <div>
                  <p className="text-sm text-muted-foreground">
                    Marketplace
                  </p>

                  <p className="font-semibold">
                    Store Management
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Management Sections */}
        <section>
          <div className="mb-4">
            <h2 className="text-xl font-semibold">
              Management Sections
            </h2>

            <p className="text-sm text-muted-foreground">
              Choose a section to manage your marketplace.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {managementItems.map((item) => {
              const Icon = item.icon;

              return (
                <Link
                  key={item.title}
                  href={item.href}
                  className="group"
                >
                  <Card className="h-full transition-all duration-300 hover:-translate-y-1 hover:border-green-500 hover:shadow-md">
                    <CardContent className="p-5">
                      <div className="mb-4 flex items-center justify-between">
                        <div className={`rounded-xl p-3 ${item.color}`}>
                          <Icon className="h-6 w-6" />
                        </div>

                        <ArrowUpRight className="h-5 w-5 text-muted-foreground transition-transform group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-green-600" />
                      </div>

                      <h3 className="font-semibold">
                        {item.title}
                      </h3>

                      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                        {item.description}
                      </p>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Admin Account */}
        <section>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                Administrator Account
              </CardTitle>

              <CardDescription>
                Your administrator account information.
              </CardDescription>
            </CardHeader>

            <CardContent>
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                <Avatar className="h-16 w-16">
                  <AvatarFallback className="bg-green-100 text-xl font-bold text-green-700">
                    {firstLetter}
                  </AvatarFallback>
                </Avatar>

                <div className="space-y-1">
                  <h3 className="font-semibold">
                    {user?.name || "Administrator"}
                  </h3>

                  <p className="text-sm text-muted-foreground">
                    {user?.email}
                  </p>

                  <Badge variant="outline" className="mt-2">
                    <ShieldCheck className="mr-1 h-3 w-3" />
                    Admin
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

      </div>
    </div>
  );
}
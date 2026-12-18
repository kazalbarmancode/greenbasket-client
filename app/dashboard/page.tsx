
"use client";

import { authClient } from "@/lib/auth-client";
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  Heart,
  CreditCard,
  Users,
  Store,
  Tags,
  Truck,
  User,
  ShieldCheck,
  ArrowUpRight,
  ChartNoAxesCombined,
} from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

type UserRole = "admin" | "store_manager" | "customer";

export default function DashboardPage() {
  const { data: session, isPending } = authClient.useSession();

  if (isPending) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <p className="text-muted-foreground">Loading Dashboard...</p>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center p-4">
        <Card className="w-full max-w-md text-center">
          <CardHeader>
            <CardTitle>Please Login First</CardTitle>
            <CardDescription>
              Login to access your GreenBasket dashboard.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button  className="bg-green-600 hover:bg-green-700">
              <a href="/sign-in">Go to Login</a>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const user = session.user;

  const role = (
    (user as typeof user & { role?: string }).role || "customer"
  ) as UserRole;

  const roleLabel = {
    admin: "Administrator",
    store_manager: "Store Manager",
    customer: "Customer",
  }[role] || "Customer";

  const firstLetter = user.name?.charAt(0).toUpperCase() || "U";

  const dashboardData = {
    admin: {
      title: "Admin Dashboard",
      description: "Manage your entire GreenBasket marketplace.",
      stats: [
        { title: "Total Users", value: "0", icon: Users },
        { title: "Total Stores", value: "0", icon: Store },
        { title: "Total Products", value: "0", icon: Package },
        { title: "Total Orders", value: "0", icon: ShoppingBag },
      ],
      activities: [
        { title: "Manage Users", description: "View and manage platform users.", icon: Users },
        { title: "Manage Stores", description: "Approve and manage grocery stores.", icon: Store },
        { title: "Categories", description: "Manage product categories.", icon: Tags },
        { title: "Payments", description: "Monitor platform transactions.", icon: CreditCard },
      ],
    },

    store_manager: {
      title: "Store Manager Dashboard",
      description: "Manage your store, products and customer orders.",
      stats: [
        { title: "Total Products", value: "0", icon: Package },
        { title: "Total Orders", value: "0", icon: ShoppingBag },
        { title: "Pending Orders", value: "0", icon: Truck },
        { title: "Total Sales", value: "৳0", icon: ChartNoAxesCombined },
      ],
      activities: [
        { title: "My Store", description: "Manage your grocery store.", icon: Store },
        { title: "Products", description: "Add, edit and manage products.", icon: Package },
        { title: "Orders", description: "Manage incoming customer orders.", icon: ShoppingBag },
        { title: "Delivery", description: "Update order delivery status.", icon: Truck },
      ],
    },

    customer: {
      title: "Customer Dashboard",
      description: "Manage your orders and grocery shopping activities.",
      stats: [
        { title: "Total Orders", value: "0", icon: ShoppingBag },
        { title: "Wishlist", value: "0", icon: Heart },
        { title: "Cart Items", value: "0", icon: Package },
        { title: "Payments", value: "0", icon: CreditCard },
      ],
      activities: [
        { title: "My Orders", description: "View and track your orders.", icon: ShoppingBag },
        { title: "Wishlist", description: "View your saved products.", icon: Heart },
        { title: "Shopping Cart", description: "Continue your grocery shopping.", icon: Package },
        { title: "My Profile", description: "Manage your personal information.", icon: User },
      ],
    },
  };

  const currentDashboard = dashboardData[role] || dashboardData.customer;

  return (
    <main className="min-h-screen bg-muted/40 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-8">

        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <LayoutDashboard className="h-4 w-4" />
              Dashboard
            </div>

            <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
              {currentDashboard.title}
            </h1>

            <p className="mt-1 text-muted-foreground">
              {currentDashboard.description}
            </p>
          </div>

          <Badge className="w-fit bg-green-100 px-3 py-1 text-green-700 hover:bg-green-100">
            {roleLabel}
          </Badge>
        </div>

        {/* Welcome Card */}
        <Card className="overflow-hidden border-none bg-linear-to-r from-green-700 to-emerald-500 text-white shadow-md">
          <CardContent className="flex flex-col justify-between gap-6 p-6 sm:flex-row sm:items-center sm:p-8">
            <div>
              <p className="text-sm text-green-100">Welcome back!</p>

              <h2 className="mt-2 text-2xl font-bold sm:text-3xl">
                Hello, {user.name} 👋
              </h2>

              <p className="mt-2 text-sm text-green-50">
                Welcome to your GreenBasket dashboard.
              </p>
            </div>

            <Avatar className="h-16 w-16 border-2 border-white/50">
              <AvatarFallback className="bg-white text-2xl font-bold text-green-700">
                {firstLetter}
              </AvatarFallback>
            </Avatar>
          </CardContent>
        </Card>

        {/* Statistics */}
        <section>
          <h2 className="mb-4 text-xl font-semibold">Overview</h2>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {currentDashboard.stats.map((item) => {
              const Icon = item.icon;

              return (
                <Card key={item.title}>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                      {item.title}
                    </CardTitle>
                    <Icon className="h-5 w-5 text-green-600" />
                  </CardHeader>

                  <CardContent>
                    <div className="text-2xl font-bold">{item.value}</div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {item.title} overview
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>

        {/* Role Based Activities */}
        <section>
          <h2 className="mb-4 text-xl font-semibold">
            Quick Access
          </h2>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {currentDashboard.activities.map((item) => {
              const Icon = item.icon;

              return (
                <Card key={item.title} className="transition hover:shadow-md">
                  <CardHeader>
                    <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-lg bg-green-100">
                      <Icon className="h-5 w-5 text-green-700" />
                    </div>

                    <CardTitle className="text-base">
                      {item.title}
                    </CardTitle>

                    <CardDescription>
                      {item.description}
                    </CardDescription>
                  </CardHeader>

                  <CardContent>
                    <Button
                      variant="outline"
                      className="w-full"
                      disabled
                    >
                      Coming Soon
                      <ArrowUpRight className="ml-2 h-4 w-4" />
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>

        {/* Account Information */}
        <section>
          <h2 className="mb-4 text-xl font-semibold">
            Account Information
          </h2>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-green-600" />
                Your Account
              </CardTitle>
              <CardDescription>
                Your GreenBasket account information.
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground">Full Name</p>
                <p className="font-medium">{user.name}</p>
              </div>

              <Separator />

              <div>
                <p className="text-sm text-muted-foreground">Email Address</p>
                <p className="font-medium">{user.email}</p>
              </div>

              <Separator />

              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm text-muted-foreground">Account Role</p>
                  <p className="font-medium">{roleLabel}</p>
                </div>

                <Badge variant="secondary">Active Session</Badge>
              </div>
            </CardContent>
          </Card>
        </section>

      </div>
    </main>
  );
}

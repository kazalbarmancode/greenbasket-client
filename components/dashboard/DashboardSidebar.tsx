
"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { authClient } from "@/lib/auth-client"

import {
  LayoutDashboard,
  Users,
  Store,
  Tags,
  Package,
  ShoppingCart,
  CreditCard,
  ClipboardList,
  Heart,
  UserRound,
  Truck,
  BarChart3,
  UserPlus,
  FileText,
  Bot,
} from "lucide-react"

import type { LucideIcon } from "lucide-react"

type UserRole = "admin" | "store_manager" | "customer"

interface MenuItem {
  title: string
  href: string
  icon: LucideIcon
}

interface SessionUser {
  role?: string
}

const dashboardMenus: Record<UserRole, MenuItem[]> = {
  admin: [
    {
  title: "My Profile",
  href: "/dashboard/admin/profile",
  icon: UserRound,
},
    {
      title: "Users",
      href: "/dashboard/admin/users",
      icon: Users,
    },
    {
      title: "Stores",
      href: "/dashboard/admin/stores",
      icon: Store,
    },
    {
      title: "Categories",
      href: "/dashboard/admin/categories",
      icon: Tags,
    },
    {
      title: "Products",
      href: "/dashboard/admin/products",
      icon: Package,
    },
    {
      title: "Orders",
      href: "/dashboard/admin/orders",
      icon: ClipboardList,
    },
    {
      title: "Payments",
      href: "/dashboard/admin/payments",
      icon: CreditCard,
    },
    {
      title: "AI Assistant",
      href: "/dashboard/admin/ai-assistant",
      icon: Bot,
    },
  ],

  store_manager: [
    {
      title: "My Store",
      href: "/dashboard/store-manager/my-store",
      icon: Store,
    },
    {
      title: "Products",
      href: "/dashboard/store-manager/products",
      icon: Package,
    },
    {
      title: "Orders",
      href: "/dashboard/store-manager/orders",
      icon: ClipboardList,
    },
    {
      title: "Sales",
      href: "/dashboard/store-manager/sales",
      icon: BarChart3,
    },
    {
      title: "Delivery",
      href: "/dashboard/store-manager/delivery",
      icon: Truck,
    },
    {
      title: "AI Assistant",
      href: "/dashboard/store-manager/ai-assistant",
      icon: Bot,
    },
  ],

  customer: [
    {
      title: "My Orders",
      href: "/dashboard/customer/my-orders",
      icon: ShoppingCart,
    },
    {
      title: "Wishlist",
      href: "/dashboard/customer/wishlist",
      icon: Heart,
    },
    {
      title: "My Cart",
      href: "/dashboard/customer/cart",
      icon: ShoppingCart,
    },
    {
      title: "My Profile",
      href: "/dashboard/customer/profile",
      icon: UserRound,
    },
    {
      title: "AI Assistant",
      href: "/ai-assistant",
      icon: Bot,
    },
    {
      title: "Apply for Store Manager",
      href: "/dashboard/customer/apply-store-manager",
      icon: UserPlus,
    },
    {
      title: "My Application",
      href: "/dashboard/customer/my-application",
      icon: FileText,
    },
  ],
}

const overviewItem: MenuItem = {
  title: "Overview",
  href: "/dashboard",
  icon: LayoutDashboard,
}

const roleLabels: Record<UserRole, string> = {
  admin: "Administrator",
  store_manager: "Store Manager",
  customer: "Customer",
}

export default function DashboardSidebar() {
  const pathname = usePathname()

  const { data: session, isPending } = authClient.useSession()

  if (isPending) {
    return (
      <aside className="hidden w-64 shrink-0 border-r bg-white p-5 lg:block">
        <p className="text-sm text-muted-foreground">
          Loading menu...
        </p>
      </aside>
    )
  }

  if (!session) {
    return null
  }

  const user = session.user as typeof session.user & SessionUser

  const userRole = user.role

  const role: UserRole =
    userRole === "admin" ||
    userRole === "store_manager" ||
    userRole === "customer"
      ? userRole
      : "customer"

  const menus = dashboardMenus[role]
  const roleLabel = roleLabels[role]

  const isActive = (href: string) => {
    return (
      pathname === href ||
      (href !== "/dashboard" &&
        pathname.startsWith(`${href}/`))
    )
  }

  const renderMenuItem = (item: MenuItem) => {
    const Icon = item.icon
    const active = isActive(item.href)

    return (
      <Link
        key={item.href + item.title}
        href={item.href}
        className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors ${
          active
            ? "bg-green-100 text-green-700"
            : "text-gray-600 hover:bg-gray-100 hover:text-green-700"
        }`}
      >
        <Icon size={19} />
        <span>{item.title}</span>
      </Link>
    )
  }

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-slate-200 bg-white lg:flex">
        <div className="border-b p-5">
          <h2 className="text-xl font-bold text-green-700">
            GreenBasket
          </h2>

          <p className="mt-1 text-xs text-muted-foreground">
            {roleLabel} Dashboard
          </p>
        </div>

        <nav className="flex-1 space-y-2 overflow-y-auto p-4">
          {renderMenuItem(overviewItem)}

          <p className="px-4 pt-5 pb-1 text-xs font-semibold tracking-wider text-gray-400 uppercase">
            Menu
          </p>

          {menus.map(renderMenuItem)}
        </nav>
      </aside>

      {/* Mobile Navigation */}
      <div className="w-full border-b border-slate-200 bg-white p-3 sm:p-4 lg:hidden">
        <div className="mb-3">
          <h2 className="font-bold text-green-700">
            GreenBasket Dashboard
          </h2>

          <p className="text-xs text-muted-foreground">
            {roleLabel}
          </p>
        </div>

        <nav className="scrollbar-hide flex gap-2 overflow-x-auto pb-2">
          {[overviewItem, ...menus].map((item) => {
            const Icon = item.icon
            const active = isActive(item.href)

            return (
              <Link
                key={item.href + item.title}
                href={item.href}
                className={`flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm ${
                  active
                    ? "bg-green-100 text-green-700"
                    : "bg-gray-100 text-gray-600"
                }`}
              >
                <Icon size={16} />
                {item.title}
              </Link>
            )
          })}
        </nav>
      </div>
    </>
  )
}
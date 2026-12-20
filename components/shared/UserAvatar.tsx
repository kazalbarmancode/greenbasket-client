
"use client";

import { useRouter } from "next/navigation";

import {
  LayoutDashboard,
  LogOut,
  Settings,
  User,
} from "lucide-react";

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface UserAvatarProps {
  userName: string;
  userEmail: string;
  userImage?: string | null;
  role: string;
  onLogout: () => void;
}

export default function UserAvatar({
  userName,
  userEmail,
  userImage,
  role,
  onLogout,
}: UserAvatarProps) {
  const router = useRouter();

  const userInitials = userName
    .split(" ")
    .filter(Boolean)
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  // Role-based Dashboard
  const dashboardRoutes: Record<string, string> = {
    admin: "/dashboard/admin",
    store_manager: "/dashboard/manager",
    customer: "/dashboard/customer",
  };

  const dashboardHref =
    dashboardRoutes[role] || "/dashboard";

  return (
    <DropdownMenu>
      {/* Only Avatar in Navbar */}
      <DropdownMenuTrigger
        aria-label="Open user menu"
        className="rounded-full border border-green-100 p-0.5 transition hover:ring-2 hover:ring-green-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500"
      >
        <Avatar className="h-10 w-10">
          <AvatarImage
            src={userImage || undefined}
            alt={userName}
          />

          <AvatarFallback className="bg-green-100 font-semibold text-green-700">
            {userInitials || "U"}
          </AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-60">

        {/* User Information */}
        <div className="px-3 py-2">
          <p className="font-semibold text-gray-900">
            {userName}
          </p>

          <p className="truncate text-xs text-gray-500">
            {userEmail}
          </p>

          <p className="mt-1 text-xs font-semibold capitalize text-green-700">
            {role.replace("_", " ")}
          </p>
        </div>

        <DropdownMenuSeparator />

        {/* Role-based Dashboard */}
        <DropdownMenuItem
          onClick={() => router.push(dashboardHref)}
        >
          <LayoutDashboard className="mr-2 h-4 w-4" />
          Dashboard
        </DropdownMenuItem>

        {/* Profile */}
        <DropdownMenuItem
          onClick={() => router.push("/dashboard/customer/profile")}
        >
          <User className="mr-2 h-4 w-4" />
          My Profile
        </DropdownMenuItem>

        {/* Settings */}
        <DropdownMenuItem
          onClick={() => router.push("/dashboard/customer/settings")}
        >
          <Settings className="mr-2 h-4 w-4" />
          Settings
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        {/* Logout */}
        <DropdownMenuItem
          onClick={onLogout}
          className="cursor-pointer text-red-600 focus:text-red-600"
        >
          <LogOut className="mr-2 h-4 w-4" />
          Sign Out
        </DropdownMenuItem>

      </DropdownMenuContent>
    </DropdownMenu>
  );
}

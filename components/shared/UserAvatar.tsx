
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
  onLogout: () => void;
}

export default function UserAvatar({
  userName,
  userEmail,
  userImage,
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

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className="flex items-center gap-2 rounded-full border border-green-100 py-1 pl-1 pr-3 transition hover:bg-green-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500"
      >
        <Avatar className="h-9 w-9">
          <AvatarImage
            src={userImage || undefined}
            alt={userName}
          />

          <AvatarFallback className="bg-green-100 font-semibold text-green-700">
            {userInitials || "U"}
          </AvatarFallback>
        </Avatar>

        <span className="max-w-28 truncate text-sm font-semibold text-gray-700">
          {userName}
        </span>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-60">

        {/* User Information */}
        <div className="flex flex-col gap-1 px-2 py-2">
          <p className="font-semibold text-gray-900">
            {userName}
          </p>

          <p className="truncate text-xs text-gray-500">
            {userEmail}
          </p>
        </div>

        <DropdownMenuSeparator />

        {/* Dashboard */}
        <DropdownMenuItem
          onClick={() => router.push("/dashboard")}
        >
          <LayoutDashboard className="mr-2 h-4 w-4" />
          Dashboard
        </DropdownMenuItem>

        {/* Profile */}
        <DropdownMenuItem
          onClick={() => router.push("/profile")}
        >
          <User className="mr-2 h-4 w-4" />
          My Profile
        </DropdownMenuItem>

        {/* Settings */}
        <DropdownMenuItem
          onClick={() => router.push("/settings")}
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

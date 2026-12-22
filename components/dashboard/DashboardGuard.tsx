
"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

import { authClient } from "@/lib/auth-client";

type UserRole = "admin" | "store_manager" | "customer";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const roleRoutes: Record<UserRole, string> = {
  admin: "/dashboard/admin",
  store_manager: "/dashboard/store-manager",
  customer: "/dashboard/customer",
};

export default function DashboardGuard({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();

  const { data: session, isPending } = authClient.useSession();

  const [verified, setVerified] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (isPending) return;

    let active = true;

    const redirectToLogin = () => {
      const callbackURL = pathname || "/dashboard";

      router.replace(
        `/signIn?callbackURL=${encodeURIComponent(callbackURL)}`
      );
    };

    const verifyUser = async () => {
      try {
        if (!session) {
          redirectToLogin();
          return;
        }

        const user = session.user as typeof session.user & {
          role?: string;
        };

        const role = user.role;

        if (
          role !== "admin" &&
          role !== "store_manager" &&
          role !== "customer"
        ) {
          redirectToLogin();
          return;
        }

        const allowedBase = roleRoutes[role as UserRole];

        const isAdminRoute =
          pathname.startsWith("/dashboard/admin");

        const isManagerRoute =
          pathname.startsWith("/dashboard/store-manager");

        const isCustomerRoute =
          pathname.startsWith("/dashboard/customer");

        const isRoleAllowed =
          (role === "admin" && isAdminRoute) ||
          (role === "store_manager" && isManagerRoute) ||
          (role === "customer" && isCustomerRoute);

        // Redirect dashboard overview to role-specific dashboard.
        if (pathname === "/dashboard") {
          router.replace(allowedBase);
          return;
        }

        // Prevent accessing another role's dashboard.
        if (!isRoleAllowed) {
          router.replace(allowedBase);
          return;
        }

        // Verify session with backend.
        if (!API_URL) {
          throw new Error("API URL is not configured.");
        }

        const response = await fetch(`${API_URL}/api/users/me`, {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        });

        if (!active) return;

        if (response.status === 401 || response.status === 403) {
          redirectToLogin();
          return;
        }

        if (!response.ok) {
          throw new Error("Unable to verify account.");
        }

        setError(false);
        setVerified(true);
      } catch {
        if (active) {
          setError(true);
        }
      }
    };

    void verifyUser();

    return () => {
      active = false;
    };
  }, [session, isPending, pathname, router]);

  if (isPending || (!verified && !error)) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="flex items-center gap-3 text-slate-600">
          <Loader2 className="animate-spin" size={24} />
          <span>Verifying your account...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3">
        <p className="text-red-600">
          Unable to verify your account. Please check your connection.
        </p>

        <button
          onClick={() => window.location.reload()}
          className="rounded-lg bg-green-600 px-5 py-2 text-white"
        >
          Try Again
        </button>
      </div>
    );
  }

  return <>{children}</>;
}

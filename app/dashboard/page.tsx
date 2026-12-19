
"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { Loader2, ShoppingBasket } from "lucide-react";

type UserRole = "admin" | "store_manager" | "customer";

export default function DashboardRedirectPage() {
  const router = useRouter();

  const { data: session, isPending } = authClient.useSession();

  const user = session?.user;

  const role = (
    user as typeof user & { role?: UserRole }
  )?.role || "customer";

  useEffect(() => {
    if (isPending) return;

    // User is not logged in
    if (!session) {
      router.replace("/sign-in?callbackURL=/dashboard");
      return;
    }

    // Redirect according to user role
    switch (role) {
      case "admin":
        router.replace("/dashboard/admin");
        break;

      case "store_manager":
        router.replace("/dashboard/store-manager");
        break;

      case "customer":
      default:
        router.replace("/dashboard/customer");
        break;
    }
  }, [isPending, session, role, router]);

  return (
    <div className="flex min-h-[80vh] flex-col items-center justify-center gap-4 bg-muted/30">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-green-100 text-green-700">
        <ShoppingBasket className="h-8 w-8" />
      </div>

      <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin text-green-600" />
        Redirecting to your dashboard...
      </div>

      <p className="text-xs text-muted-foreground">
        Welcome to GreenBasket
      </p>
    </div>
  );
}

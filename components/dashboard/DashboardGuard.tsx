
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export default function DashboardGuard({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [status, setStatus] = useState<
    "checking" | "allowed" | "error"
  >("checking");

  useEffect(() => {
    let isMounted = true;

    const verifyUser = async () => {
      try {
        const response = await fetch(`${API_URL}/api/users/me`, {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        });

        if (!isMounted) return;

        if (response.status === 401 || response.status === 403) {
          router.replace("/signIn");
          return;
        }

        if (!response.ok) {
          setStatus("error");
          return;
        }

        setStatus("allowed");
      } catch {
        if (isMounted) {
          setStatus("error");
        }
      }
    };

    verifyUser();

    return () => {
      isMounted = false;
    };
  }, [router]);

  if (status === "checking") {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="flex items-center gap-3 text-slate-600">
          <Loader2 className="animate-spin" size={24} />
          <span>Verifying your account...</span>
        </div>
      </div>
    );
  }

  if (status === "error") {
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

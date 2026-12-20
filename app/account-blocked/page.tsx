"use client";

import Link from "next/link";
import { ShieldAlert, Mail, Home, LogOut } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { useRouter } from "next/navigation";

export default function AccountBlockedPage() {
    
    const router = useRouter();
  const handleLogout = async () => {
  try {
    await authClient.signOut();

    router.replace("/signIn");
    router.refresh();
  } catch (error) {
    console.error("Logout failed:", error);
  }
};
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-lg rounded-3xl border border-red-100 bg-white p-8 text-center shadow-xl sm:p-10">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-red-50">
          <ShieldAlert className="h-11 w-11 text-red-600" />
        </div>

        <p className="mb-3 text-sm font-bold uppercase tracking-widest text-red-600">
          Account Restricted
        </p>

        <h1 className="mb-4 text-3xl font-extrabold text-slate-900">
          Your Account Has Been Blocked
        </h1>

        <p className="mb-8 leading-7 text-slate-600">
          Your GreenBasket account has been temporarily restricted by
          the administrator. You cannot access protected features
          while this restriction is active.
        </p>

        <div className="mb-8 rounded-xl bg-slate-50 p-4 text-left">
          <div className="flex items-start gap-3">
            <Mail className="mt-1 h-5 w-5 shrink-0 text-green-700" />
            <div>
              <h2 className="font-bold text-slate-800">
                Need assistance?
              </h2>
              <p className="mt-1 text-sm leading-6 text-slate-600">
                Please contact GreenBasket support for more information
                about your account restriction.
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <button
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-green-600 px-5 py-3 font-semibold text-white transition hover:bg-green-700"
          >
            <LogOut size={18} />
            Sign Out
          </button>

          <Link
            href="/"
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-5 py-3 font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <Home size={18} />
            Back to Home
          </Link>
        </div>

        <p className="mt-8 text-xs text-slate-400">
          GreenBasket · Smart Grocery Marketplace
        </p>
      </div>
    </main>
  );
}
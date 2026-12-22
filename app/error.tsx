
"use client";

import { useEffect } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  RefreshCw,
  Home,
  Leaf,
} from "lucide-react";

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorPage({
  error,
  reset,
}: ErrorPageProps) {
  useEffect(() => {
    console.error("GreenBasket Application Error:", error);
  }, [error]);

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-linear-to-br from-green-50 via-white to-emerald-50 px-4 py-16">
      {/* Background */}
      <div className="absolute -left-20 -top-20 h-72 w-72 rounded-full bg-green-200/30 blur-3xl" />
      <div className="absolute -bottom-20 -right-20 h-72 w-72 rounded-full bg-emerald-200/30 blur-3xl" />

      <div className="relative mx-auto w-full max-w-lg text-center">
        {/* Error Icon */}
        <div className="relative mx-auto mb-8 flex h-28 w-28 items-center justify-center rounded-3xl bg-red-50 shadow-lg shadow-red-100">
          <AlertTriangle
            size={55}
            strokeWidth={1.5}
            className="text-red-500"
          />

          <span className="absolute -right-3 -top-3 flex h-11 w-11 items-center justify-center rounded-full border-4 border-white bg-green-600">
            <Leaf size={20} className="text-white" />
          </span>
        </div>

        <p className="mb-3 text-sm font-bold uppercase tracking-[0.25em] text-red-500">
          Something went wrong
        </p>

        <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
          Oops! Something went wrong.
        </h1>

        <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-gray-500 sm:text-base">
          We are sorry for the inconvenience. Something unexpected
          happened while loading this page. Please try again.
        </p>

        {/* Error Reference */}
        {error.digest && (
          <p className="mt-4 text-xs text-gray-400">
            Error Reference: {error.digest}
          </p>
        )}

        {/* Actions */}
        <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
          <button
            onClick={reset}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-600 px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-green-600/20 transition-all duration-300 hover:-translate-y-1 hover:bg-green-700"
          >
            <RefreshCw size={18} />
            Try Again
          </button>

          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-green-200 bg-white px-7 py-3.5 text-sm font-bold text-green-700 transition-all duration-300 hover:-translate-y-1 hover:border-green-500 hover:bg-green-50"
          >
            <Home size={18} />
            Back to Home
          </Link>
        </div>

        <div className="mt-12 text-xs font-medium text-gray-400">
          GreenBasket · Fresh groceries, delivered with care.
        </div>
      </div>
    </main>
  );
}


import Link from "next/link";
import {
  ArrowLeft,
  Home,
  ShoppingBag,
  Leaf,
  SearchX,
} from "lucide-react";

export default function NotFound() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-linear-to-br from-green-50 via-white to-emerald-50 px-4 py-16">
      {/* Background */}
      <div className="absolute -left-20 -top-20 h-72 w-72 rounded-full bg-green-200/30 blur-3xl" />
      <div className="absolute -bottom-20 -right-20 h-72 w-72 rounded-full bg-emerald-200/30 blur-3xl" />

      <div className="relative mx-auto w-full max-w-xl text-center">
        {/* Illustration */}
        <div className="relative mx-auto mb-8 flex h-48 w-48 items-center justify-center rounded-full bg-green-100">
          <div className="absolute inset-4 animate-pulse rounded-full border-2 border-dashed border-green-300" />

          <SearchX
            size={85}
            strokeWidth={1.3}
            className="text-green-600"
          />

          <span className="absolute right-5 top-5 flex h-11 w-11 animate-bounce items-center justify-center rounded-full bg-yellow-400 shadow-md">
            <Leaf size={23} className="text-green-900" />
          </span>
        </div>

        {/* Error */}
        <p className="mb-3 text-sm font-bold uppercase tracking-[0.3em] text-green-600">
          Page Not Found
        </p>

        <h1 className="text-7xl font-black tracking-tight text-gray-900 sm:text-8xl">
          4<span className="text-green-600">0</span>4
        </h1>

        <h2 className="mt-5 text-2xl font-bold text-gray-800 sm:text-3xl">
          Oops! Nothing fresh here.
        </h2>

        <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-gray-500 sm:text-base">
          The page you are looking for might have been removed,
          had its name changed, or is temporarily unavailable.
        </p>

        {/* Buttons */}
        <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-600 px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-green-600/20 transition-all duration-300 hover:-translate-y-1 hover:bg-green-700"
          >
            <Home size={18} />
            Back to Home
          </Link>

          <Link
            href="/shop"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-green-200 bg-white px-7 py-3.5 text-sm font-bold text-green-700 transition-all duration-300 hover:-translate-y-1 hover:border-green-500 hover:bg-green-50"
          >
            <ShoppingBag size={18} />
            Explore Shop
          </Link>
        </div>

        <Link
          href="/"
          className="mt-8 inline-flex items-center gap-2 text-sm font-medium text-gray-400 transition-colors hover:text-green-600"
        >
          <ArrowLeft size={15} />
          Return to GreenBasket
        </Link>

        <div className="mt-12 text-xs font-medium text-gray-400">
          GreenBasket · Fresh groceries, delivered with care.
        </div>
      </div>
    </main>
  );
}

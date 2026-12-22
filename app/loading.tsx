
import { Leaf, ShoppingBasket } from "lucide-react";

export default function Loading() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-linear-to-br from-green-50 via-white to-emerald-50 px-4">
      <div className="absolute -left-20 -top-20 h-64 w-64 rounded-full bg-green-200/30 blur-3xl" />
      <div className="absolute -bottom-20 -right-20 h-72 w-72 rounded-full bg-emerald-200/30 blur-3xl" />

      <div className="relative flex w-full max-w-md flex-col items-center text-center">
        {/* Logo */}
        <div className="relative mb-8 flex h-24 w-24 items-center justify-center rounded-3xl bg-green-600 shadow-xl shadow-green-600/20">
          <ShoppingBasket
            size={46}
            strokeWidth={1.8}
            className="text-white"
          />

          <span className="absolute -right-2 -top-2 flex h-9 w-9 items-center justify-center rounded-full border-4 border-white bg-yellow-400">
            <Leaf size={17} className="text-green-800" />
          </span>

          <span className="absolute inset-0 animate-ping rounded-3xl border-2 border-green-400 opacity-20" />
        </div>

        {/* Brand */}
        <h1 className="text-3xl font-extrabold tracking-tight text-gray-900">
          Green<span className="text-green-600">Basket</span>
        </h1>

        <p className="mt-3 text-sm font-medium text-gray-500">
          Fresh groceries, delivered with care.
        </p>

        {/* Loading Dots */}
        <div className="mt-10 flex items-center gap-3">
          <div className="h-2.5 w-2.5 animate-bounce rounded-full bg-green-600 animation-delay:[-0.3s]" />
          <div className="h-2.5 w-2.5 animate-bounce rounded-full bg-green-500 animation-delay:[-0.15s]" />
          <div className="h-2.5 w-2.5 animate-bounce rounded-full bg-green-400" />
        </div>

        <p className="mt-5 animate-pulse text-sm font-semibold text-green-700">
          Preparing something fresh for you...
        </p>

        {/* Animated Progress Bar */}
        <div className="mt-6 h-1.5 w-56 overflow-hidden rounded-full bg-green-100">
          <div className="h-full w-1/2 animate-[pulse_1.5s_ease-in-out_infinite] rounded-full bg-green-600" />
        </div>

        <p className="mt-8 text-xs text-gray-400">
          Please wait a moment. Thank you for your patience!
        </p>
      </div>
    </main>
  );
}


import Link from "next/link";
import {
  ArrowRight,
  BadgePercent,
  ShoppingBag,
  Sparkles,
  Tag,
} from "lucide-react";

import { getAllProducts } from "@/lib/product-api";
import ProductCard from "@/components/dashboard/ProductCard";
import { Product } from "@/types/product";

export const dynamic = "force-dynamic";

export default async function OffersPage() {
let products: Product[] = [];  let errorMessage = "";

  try {
    const response = await getAllProducts({
      page: 1,
      limit: 100,
      sortBy: "newest",
    });

    products = response.data.filter(
      (product: Product) =>
        product.discountPrice != null &&
        product.discountPrice > 0 &&
        product.discountPrice < product.price
    );
  } catch (error) {
    console.error("Offers page error:", error);
    errorMessage = "Unable to load offers right now.";
  }

  return (
    <main className="min-h-screen bg-slate-50">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-linear-to-br from-emerald-700 via-emerald-600 to-teal-500 px-4 py-20 text-white sm:px-6 lg:px-8">
        <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -bottom-28 -left-20 h-80 w-80 rounded-full bg-emerald-300/20 blur-3xl" />

        <div className="relative mx-auto max-w-7xl">
          <div className="grid items-center gap-10 md:grid-cols-2">
            <div>
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold backdrop-blur">
                <Sparkles size={16} />
                Special Deals at GreenBasket
              </div>

              <h1 className="max-w-xl text-4xl font-extrabold leading-tight sm:text-5xl lg:text-6xl">
                Fresh Deals,
                <span className="block text-yellow-300">
                  Better Savings!
                </span>
              </h1>

              <p className="mt-5 max-w-lg text-base leading-7 text-emerald-50 sm:text-lg">
                Save more on your everyday groceries. Explore our
                exclusive discounted products and enjoy fresh
                quality at better prices.
              </p>

              <Link
                href="#available-offers"
                className="mt-8 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 font-bold text-emerald-700 shadow-lg transition hover:-translate-y-1 hover:bg-emerald-50"
              >
                Explore Offers
                <ArrowRight size={18} />
              </Link>
            </div>

            <div className="hidden md:flex md:justify-center">
              <div className="relative flex h-64 w-64 items-center justify-center rounded-full border border-white/20 bg-white/10 shadow-2xl backdrop-blur-sm lg:h-80 lg:w-80">
                <div className="absolute inset-5 rounded-full border border-dashed border-white/30" />
                <div className="text-center">
                  <BadgePercent
                    size={100}
                    className="mx-auto text-yellow-300"
                    strokeWidth={1.5}
                  />
                  <p className="mt-3 text-3xl font-black">
                    SAVE MORE
                  </p>
                  <p className="mt-1 text-sm text-emerald-100">
                    Shop your favorites
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Offers Section */}
      <section
        id="available-offers"
        className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
      >
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="mb-3 flex items-center gap-2 font-semibold text-emerald-600">
              <Tag size={18} />
              Limited Time Deals
            </div>

            <h2 className="text-3xl font-extrabold text-slate-900 sm:text-4xl">
              Todays Best Offers
            </h2>

            <p className="mt-2 text-sm text-slate-500 sm:text-base">
              Discover amazing deals on your favorite products.
            </p>
          </div>

          <Link
            href="/shop"
            className="inline-flex items-center gap-2 font-semibold text-emerald-600 transition hover:text-emerald-700"
          >
            Browse All Products
            <ArrowRight size={18} />
          </Link>
        </div>

        {errorMessage ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-10 text-center">
            <p className="font-semibold text-red-600">
              {errorMessage}
            </p>
          </div>
        ) : products.length > 0 ? (
          <>
            <div className="mb-6 flex items-center gap-2 text-sm text-slate-500">
              <ShoppingBag size={17} />
              <span>
                {products.length} discounted products available
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
              {products.map((product) => (
                <div key={product._id} className="relative">
                  <div className="absolute left-2 top-2 z-10 inline-flex items-center gap-1 rounded-full bg-red-500 px-3 py-1.5 text-xs font-bold text-white shadow-md">
                    <BadgePercent size={14} />
                    {Math.round(
                      ((product.price - product.discountPrice!) /
                        product.price) *
                        100
                    )}
                    % OFF
                  </div>

                  <ProductCard product={product} />
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-16 text-center">
            <BadgePercent
              size={48}
              className="mx-auto mb-4 text-emerald-500"
            />

            <h3 className="text-xl font-bold text-slate-800">
              No Offers Available Right Now
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              We are preparing some exciting deals for you.
              Please check back soon!
            </p>

            <Link
              href="/shop"
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-3 font-semibold text-white transition hover:bg-emerald-700"
            >
              Explore Products
              <ArrowRight size={17} />
            </Link>
          </div>
        )}
      </section>

      {/* Bottom Banner */}
      <section className="px-4 pb-16 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 rounded-3xl bg-emerald-50 p-8 text-center sm:flex-row sm:text-left lg:p-10">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900">
              More Freshness, Less Spending!
            </h2>
            <p className="mt-2 text-slate-600">
              Explore our complete collection of fresh groceries.
            </p>
          </div>

          <Link
            href="/shop"
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3.5 font-bold text-white transition hover:bg-emerald-700"
          >
            Shop Now
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    </main>
  );
}

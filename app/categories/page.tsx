
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Search,
  Package,
  Loader2,
  RefreshCw,
  LayoutGrid,
} from "lucide-react";
import toast from "react-hot-toast";

interface Category {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  image?: string;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
const fetchCategories = useCallback(async (signal?: AbortSignal) => {
  setError("");

  try {
    if (!API_URL) {
      throw new Error("API URL is not configured.");
    }

    const response = await fetch(`${API_URL}/api/categories`, {
      method: "GET",
      cache: "no-store",
      signal,
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Failed to load categories.");
    }

    const categoryData = Array.isArray(result)
      ? result
      : result.data?.categories ?? result.data ?? [];

    if (!Array.isArray(categoryData)) {
      throw new Error("Invalid category response.");
    }

    setCategories(categoryData);
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") return;

    const message =
      err instanceof Error ? err.message : "Something went wrong.";

    setError(message);
    toast.error(message);
  } finally {
    if (!signal?.aborted) {
      setLoading(false);
    }
  }
}, []);
useEffect(() => {
  const controller = new AbortController();

  const loadCategories = async () => {
    await fetchCategories(controller.signal);
  };

  void loadCategories();

  return () => controller.abort();
}, [fetchCategories]);
  const filteredCategories = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return categories;

    return categories.filter(
      (category) =>
        category.name.toLowerCase().includes(query) ||
        category.description?.toLowerCase().includes(query),
    );
  }, [categories, search]);

  return (
    <main className="min-h-screen bg-slate-50">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-linear-to-br from-emerald-950 via-emerald-900 to-green-800">
        <div className="absolute -right-20 -top-24 h-72 w-72 rounded-full bg-emerald-400/10 blur-3xl" />
        <div className="absolute -bottom-32 -left-20 h-72 w-72 rounded-full bg-green-400/10 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div className="max-w-2xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-medium text-emerald-100">
              <LayoutGrid size={16} />
              Explore GreenBasket
            </div>

            <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
              Explore All Categories
            </h1>

            <p className="mt-5 max-w-xl text-base leading-7 text-emerald-100/80 sm:text-lg">
              Discover fresh groceries, everyday essentials, and everything
              you need — all organized in one place.
            </p>

            <div className="mt-8 flex items-center gap-2 text-sm text-emerald-100/80">
              <Link href="/" className="transition hover:text-white">
                Home
              </Link>
              <span>/</span>
              <span className="font-semibold text-white">Categories</span>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 sm:py-16">
        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-bold uppercase tracking-wider text-emerald-600">
              Browse Collections
            </p>

            <h2 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
              Shop by Category
            </h2>

            <p className="mt-2 text-sm text-slate-500 sm:text-base">
              Find exactly what you are looking for.
            </p>
          </div>

          <div className="text-sm font-medium text-slate-500">
            {loading ? "Loading categories..." : `${categories.length} Categories`}
          </div>
        </div>

        {/* Search */}
        <div className="mb-9 max-w-md">
          <div className="relative">
            <Search
              size={19}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search categories..."
              className="w-full rounded-xl border border-slate-200 bg-white py-3.5 pl-12 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
            />
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <div className="flex min-h-64 items-center justify-center">
            <div className="text-center">
              <Loader2 className="mx-auto h-10 w-10 animate-spin text-emerald-600" />
              <p className="mt-4 text-sm font-medium text-slate-500">
                Loading categories...
              </p>
            </div>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="rounded-2xl border border-red-200 bg-white px-6 py-12 text-center">
            <Package className="mx-auto h-12 w-12 text-red-400" />
            <h3 className="mt-4 text-lg font-bold text-slate-900">
              Unable to load categories
            </h3>
            <p className="mt-2 text-sm text-slate-500">{error}</p>

            <button
              type="button"
              onClick={() => void fetchCategories()}
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
            >
              <RefreshCw size={16} />
              Try Again
            </button>
          </div>
        )}

        {/* Empty */}
        {!loading && !error && filteredCategories.length === 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
            <Search className="mx-auto h-12 w-12 text-slate-300" />

            <h3 className="mt-4 text-lg font-bold text-slate-800">
              No categories found
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Try searching with a different category name.
            </p>

            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="mt-5 text-sm font-semibold text-emerald-600 hover:text-emerald-700"
              >
                Clear Search
              </button>
            )}
          </div>
        )}

        {/* Category Grid */}
        {!loading && !error && filteredCategories.length > 0 && (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 lg:grid-cols-4">
            {filteredCategories.map((category) => (
              <Link
                key={category._id}
                href={`/shop?category=${encodeURIComponent(category.slug)}`}
                className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-xl"
              >
                <div className="relative aspect-4/3 overflow-hidden bg-emerald-50">
                  {category.image ? (
                    <Image
                      src={category.image}
                      alt={category.name}
                      fill
                      unoptimized
                      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                      className="object-cover transition duration-500 group-hover:scale-110"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <Package
                        size={48}
                        className="text-emerald-300 transition duration-300 group-hover:scale-110"
                      />
                    </div>
                  )}

                  <div className="absolute inset-0 bg-linear-to-t from-black/20 to-transparent opacity-0 transition group-hover:opacity-100" />
                </div>

                <div className="p-4 sm:p-5">
                  <h3 className="line-clamp-1 text-base font-bold text-slate-900 transition group-hover:text-emerald-700 sm:text-lg">
                    {category.name}
                  </h3>

                  <p className="mt-2 line-clamp-2 min-h-10 text-xs leading-5 text-slate-500 sm:text-sm">
                    {category.description || "Explore products in this category."}
                  </p>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                    <span className="text-xs font-semibold text-emerald-600 sm:text-sm">
                      Explore Products
                    </span>

                    <ArrowRight
                      size={17}
                      className="text-emerald-600 transition group-hover:translate-x-1"
                    />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

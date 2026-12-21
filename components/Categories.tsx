
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import toast from "react-hot-toast";
import { ArrowRight, Package } from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface Category {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  image?: string;
}

interface CategorySectionProps {
  limit?: number;
  showViewAll?: boolean;
}

export default function CategorySection({
  limit = 8,
  showViewAll = true,
}: CategorySectionProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    const fetchCategories = async () => {
      try {
        const response = await fetch(`${API_URL}/api/categories`, {
          cache: "no-store",
          signal: controller.signal,
        });

        const result = await response.json();

        if (!response.ok || result.success === false) {
          throw new Error(
            result.message || "Failed to load categories."
          );
        }

        const data: Category[] = Array.isArray(result.data)
          ? result.data
          : result.data?.categories || result.data?.items || [];

        setCategories(data);
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }

        setError(true);

        toast.error(
          err instanceof Error
            ? err.message
            : "Unable to load categories."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    void fetchCategories();

    return () => controller.abort();
  }, []);

  const displayedCategories = categories.slice(0, limit);

  return (
    <section className="bg-white py-14 md:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

        {/* Section Heading */}
        <div className="mb-9 flex items-end justify-between gap-4">
          <div>
            <span className="text-sm font-bold uppercase tracking-wider text-green-600">
              Explore GreenBasket
            </span>

            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-gray-900 md:text-3xl">
              Shop by Category
            </h2>

            <p className="mt-2 text-sm text-gray-500 md:text-base">
              Discover everything you need for your daily essentials.
            </p>
          </div>

          {showViewAll && (
            <Link
              href="/categories"
              className="hidden shrink-0 items-center gap-2 rounded-lg border border-green-200 px-4 py-2.5 text-sm font-semibold text-green-700 transition hover:border-green-600 hover:bg-green-50 sm:inline-flex"
            >
              View All
              <ArrowRight size={16} />
            </Link>
          )}
        </div>

        {/* Loading Skeleton */}
        {loading ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: limit }).map((_, index) => (
              <div
                key={index}
                className="animate-pulse overflow-hidden rounded-2xl border border-gray-100 bg-white"
              >
                <div className="aspect-4/3 bg-gray-100" />
                <div className="space-y-3 p-4">
                  <div className="h-4 w-2/3 rounded bg-gray-200" />
                  <div className="h-3 w-full rounded bg-gray-100" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-100 bg-red-50 py-10 text-center">
            <p className="text-sm font-medium text-red-600">
              Unable to load categories. Please refresh the page.
            </p>
          </div>
        ) : displayedCategories.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-200 py-12 text-center">
            <Package className="mx-auto text-gray-400" size={36} />
            <p className="mt-3 text-sm font-medium text-gray-500">
              No categories available.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
            {displayedCategories.map((category) => (
              <Link
                key={category._id}
                href={`/shop?category=${encodeURIComponent(category.slug)}`}
                className="group overflow-hidden rounded-2xl border border-gray-200 bg-white transition-all duration-300 hover:-translate-y-1 hover:border-green-300 hover:shadow-xl hover:shadow-green-900/5"
              >
                {/* Image */}
                <div className="relative aspect-4/3 overflow-hidden bg-green-50">
                  {category.image ? (
                    <Image
                      src={category.image}
                      alt={category.name}
                      fill
                      unoptimized
                      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-green-300">
                      <Package size={45} strokeWidth={1.2} />
                    </div>
                  )}

                  <div className="absolute inset-0 bg-linear-to-t from-black/25 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

                  <div className="absolute bottom-3 right-3 flex h-9 w-9 translate-y-2 items-center justify-center rounded-full bg-white text-green-700 opacity-0 shadow-lg transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                    <ArrowRight size={17} />
                  </div>
                </div>

                {/* Category Details */}
                <div className="p-3.5 sm:p-4">
                  <h3 className="line-clamp-1 text-sm font-bold text-gray-900 transition-colors group-hover:text-green-700 sm:text-base">
                    {category.name}
                  </h3>

                  <p className="mt-1.5 line-clamp-2 min-h-9 text-xs leading-5 text-gray-500 sm:text-sm">
                    {category.description ||
                      "Explore products in this category."}
                  </p>

                  <div className="mt-3 flex items-center gap-1 text-xs font-semibold text-green-700">
                    Explore
                    <ArrowRight
                      size={14}
                      className="transition-transform group-hover:translate-x-1"
                    />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* Mobile View All */}
        {showViewAll && !loading && !error && categories.length > limit && (
          <div className="mt-7 text-center sm:hidden">
            <Link
              href="/categories"
              className="inline-flex items-center gap-2 rounded-lg border border-green-200 px-5 py-3 text-sm font-semibold text-green-700 transition hover:bg-green-50"
            >
              View All Categories
              <ArrowRight size={16} />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}

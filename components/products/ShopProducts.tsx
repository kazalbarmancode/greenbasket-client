
"use client";

import { useEffect, useMemo, useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";

import type { Product } from "@/types/product";
import { getAllProducts } from "@/lib/product-api";
import ProductCard from "../dashboard/ProductCard";

const PRODUCTS_PER_PAGE = 8;

const INITIAL_PAGINATION = {
  total: 0,
  page: 1,
  limit: PRODUCTS_PER_PAGE,
  totalPages: 0,
};

export default function ShopProducts() {
  // Products
  const [products, setProducts] = useState<Product[]>([]);

  // Filters
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState("newest");

  // Pagination
  const [pagination, setPagination] = useState(INITIAL_PAGINATION);

  const [pageState, setPageState] = useState({
    page: 1,
    filterKey: "",
  });

  // Loading and error
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryKey, setRetryKey] = useState(0);

  // Filter key
  const filterKey = JSON.stringify({
    search,
    category,
    minPrice,
    maxPrice,
    inStockOnly,
    sortBy,
  });

  // Filter change হলে প্রথম পেজে ফিরে যাবে
  const currentPage =
    pageState.filterKey === filterKey ? pageState.page : 1;

  // Fetch products from backend
  useEffect(() => {
    let active = true;

    const fetchProducts = async () => {
      setLoading(true);
      setError("");

      try {
        const result = await getAllProducts({
          page: currentPage,
          limit: PRODUCTS_PER_PAGE,
          search: search.trim() || undefined,
          category,
          minPrice:
            minPrice !== "" ? Number(minPrice) : undefined,
          maxPrice:
            maxPrice !== "" ? Number(maxPrice) : undefined,
          inStockOnly,
          sortBy: sortBy === "name" ? "name-asc" : sortBy,
        });

        if (!active) return;

        if (!result || !Array.isArray(result.data)) {
          throw new Error("Invalid products API response");
        }

        if (!result.pagination) {
          throw new Error("Pagination data is missing from API");
        }

        setProducts(result.data);
        setPagination(result.pagination);
      } catch (err) {
        if (!active) return;

        console.error("Shop Products Error:", err);

        setError(
          err instanceof Error
            ? err.message
            : "Failed to load products."
        );

        setProducts([]);
        setPagination(INITIAL_PAGINATION);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    const timer = setTimeout(
      fetchProducts,
      search.trim() ? 350 : 0
    );

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [
    currentPage,
    search,
    category,
    minPrice,
    maxPrice,
    inStockOnly,
    sortBy,
    retryKey,
  ]);

  // Categories from currently loaded products
  const categories = useMemo(() => {
    return [
      ...new Set(
        products
          .map((product) => product.categoryName)
          .filter((name): name is string => Boolean(name))
      ),
    ].sort();
  }, [products]);

  // Change page
  const changePage = (page: number) => {
    if (page < 1 || page > pagination.totalPages) return;

    setPageState({
      page,
      filterKey,
    });
  };

  // Retry fetching
  const handleRetry = () => {
    setRetryKey((previous) => previous + 1);
  };

  // Clear filters
  const clearFilters = () => {
    setSearch("");
    setCategory("all");
    setMinPrice("");
    setMaxPrice("");
    setInStockOnly(false);
    setSortBy("newest");

    setPageState({
      page: 1,
      filterKey: "",
    });
  };

  return (
    <div>
      {/* Search */}
      <div className="relative mb-6">
        <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />

        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search products, stores, categories..."
          className="w-full rounded-xl border border-slate-200 bg-white py-4 pl-12 pr-4 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
        />
      </div>

      {/* Filters */}
      <div className="mb-8 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-5 w-5 text-emerald-600" />

            <h3 className="font-semibold text-slate-900">
              Filter Products
            </h3>
          </div>

          <button
            type="button"
            onClick={clearFilters}
            className="flex items-center gap-1 text-sm font-medium text-red-500 hover:text-red-600"
          >
            <X size={16} />
            Clear Filters
          </button>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {/* Category */}
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Category
            </label>

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-emerald-500"
            >
              <option value="all">All Categories</option>

              {categories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          {/* Minimum Price */}
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Minimum Price (৳)
            </label>

            <input
              type="number"
              min="0"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              placeholder="Min price"
              className="w-full rounded-lg border border-slate-200 px-3 py-3 text-sm outline-none focus:border-emerald-500"
            />
          </div>

          {/* Maximum Price */}
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Maximum Price (৳)
            </label>

            <input
              type="number"
              min="0"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              placeholder="Max price"
              className="w-full rounded-lg border border-slate-200 px-3 py-3 text-sm outline-none focus:border-emerald-500"
            />
          </div>

          {/* Sorting */}
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Sort By
            </label>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-emerald-500"
            >
              <option value="newest">Newest First</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="name">Name: A to Z</option>
            </select>
          </div>
        </div>

        {/* Availability */}
        <label className="mt-5 flex cursor-pointer items-center gap-2 text-sm text-slate-700">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => setInStockOnly(e.target.checked)}
            className="h-4 w-4 accent-emerald-600"
          />

          Show only available products
        </label>
      </div>

      {/* Results Header */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl font-bold text-slate-900">
          All Products
        </h2>

        <p className="text-sm text-slate-500">
          Showing {products.length} of {pagination.total} products
        </p>
      </div>

      {/* Loading */}
      {loading ? (
        <div className="py-16 text-center text-sm text-slate-500">
          Loading products...
        </div>
      ) : error ? (
        /* Error */
        <div className="rounded-2xl border border-red-200 bg-white px-4 py-16 text-center">
          <p className="text-sm text-red-500">
            {error}
          </p>

          <button
            type="button"
            onClick={handleRetry}
            className="mt-4 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            Try Again
          </button>
        </div>
      ) : products.length > 0 ? (
        <>
          {/* Product Grid */}
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard
                key={product._id}
                product={product}
              />
            ))}
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                disabled={currentPage === 1 || loading}
                onClick={() => changePage(currentPage - 1)}
                className="rounded-lg border bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Previous
              </button>

              {Array.from(
                { length: pagination.totalPages },
                (_, index) => index + 1
              ).map((page) => (
                <button
                  type="button"
                  key={page}
                  onClick={() => changePage(page)}
                  disabled={loading}
                  className={`h-10 min-w-10 rounded-lg px-3 text-sm font-semibold ${
                    currentPage === page
                      ? "bg-emerald-600 text-white"
                      : "border bg-white text-slate-700 hover:bg-emerald-50"
                  }`}
                >
                  {page}
                </button>
              ))}

              <button
                type="button"
                disabled={
                  currentPage === pagination.totalPages || loading
                }
                onClick={() => changePage(currentPage + 1)}
                className="rounded-lg border bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </>
      ) : (
        /* Empty State */
        <div className="rounded-2xl border border-dashed bg-white px-4 py-16 text-center">
          <Search className="mx-auto mb-3 h-10 w-10 text-slate-300" />

          <h3 className="text-lg font-semibold text-slate-800">
            No Products Found
          </h3>

          <p className="mt-2 text-sm text-slate-500">
            Try another search keyword or change your filters.
          </p>

          <button
            type="button"
            onClick={clearFilters}
            className="mt-5 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            Clear All Filters
          </button>
        </div>
      )}
    </div>
  );
}

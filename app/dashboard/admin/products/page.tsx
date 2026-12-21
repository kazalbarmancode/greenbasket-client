
"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";

import {
  getAdminProducts,
  updateProductStatus,
  updateProductFeatured,
} from "@/lib/product-api";

import type { Product } from "@/types/product";

import {
  Package,
  Search,
  RefreshCw,
  Loader2,
  AlertCircle,
  Star,
  Boxes,
  CheckCircle,
  XCircle,
  Plus,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

type AdminProduct = Product & {
  isActive: boolean;
};

const ITEMS_PER_PAGE = 8;

export default function AdminProductsPage() {
  const { data: session, isPending } = authClient.useSession();

  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);

  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const userRole = (
    session?.user as { role?: string } | undefined
  )?.role;

  // Initial product loading
  useEffect(() => {
    if (isPending || !session || userRole !== "admin") {
      return;
    }

    let cancelled = false;

    const loadProducts = async () => {
      try {
        const response = await getAdminProducts({
          page: 1,
          limit: 100,
        });

        if (!cancelled) {
          setProducts(response.data as AdminProduct[]);
          setError("");
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Failed to load products."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void loadProducts();

    return () => {
      cancelled = true;
    };
  }, [isPending, session, userRole]);

  // Refresh products
  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError("");
      setSuccess("");

      const response = await getAdminProducts({
        page: 1,
        limit: 100,
      });

      setProducts(response.data as AdminProduct[]);
      setCurrentPage(1);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load products."
      );
    } finally {
      setLoading(false);
    }
  };

  // Categories
  const categories = useMemo(
    () => [
      ...new Set(
        products
          .map((product) => product.categoryName)
          .filter(
            (category): category is string =>
              Boolean(category)
          )
      ),
    ],
    [products]
  );

  // Search and category filtering
  const filteredProducts = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return products.filter((product) => {
      const matchesSearch =
        product.name.toLowerCase().includes(keyword) ||
        product.slug.toLowerCase().includes(keyword);

      const matchesCategory =
        selectedCategory === "all" ||
        product.categoryName === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [products, search, selectedCategory]);

  // Pagination
  const totalPages = Math.ceil(
    filteredProducts.length / ITEMS_PER_PAGE
  );

  const safeCurrentPage = Math.min(
    currentPage,
    Math.max(totalPages, 1)
  );

  const paginatedProducts = useMemo(() => {
    const startIndex =
      (safeCurrentPage - 1) * ITEMS_PER_PAGE;

    return filteredProducts.slice(
      startIndex,
      startIndex + ITEMS_PER_PAGE
    );
  }, [filteredProducts, safeCurrentPage]);

  const startItem =
    filteredProducts.length === 0
      ? 0
      : (safeCurrentPage - 1) * ITEMS_PER_PAGE + 1;

  const endItem = Math.min(
    safeCurrentPage * ITEMS_PER_PAGE,
    filteredProducts.length
  );

  // Activate / Deactivate product
  const handleStatusChange = async (product: AdminProduct) => {
    const productId = String(product._id);
    const nextStatus = !product.isActive;

    try {
      setUpdatingId(productId);
      setError("");
      setSuccess("");

      await updateProductStatus(productId, nextStatus);

      setProducts((current) =>
        current.map((item) =>
          String(item._id) === productId
            ? { ...item, isActive: nextStatus }
            : item
        )
      );

      setSuccess(
        nextStatus
          ? `${product.name} activated successfully.`
          : `${product.name} deactivated successfully.`
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to update product status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // Featured product
  const handleFeaturedChange = async (product: AdminProduct) => {
    const productId = String(product._id);
    const nextFeatured = !product.isFeatured;

    try {
      setUpdatingId(productId);
      setError("");
      setSuccess("");

      await updateProductFeatured(productId, nextFeatured);

      setProducts((current) =>
        current.map((item) =>
          String(item._id) === productId
            ? { ...item, isFeatured: nextFeatured }
            : item
        )
      );

      setSuccess(
        nextFeatured
          ? `${product.name} added to featured products.`
          : `${product.name} removed from featured products.`
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to update featured status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // Session loading
  if (isPending) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
      </div>
    );
  }

  // Admin protection
  if (!session || userRole !== "admin") {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
        <AlertCircle className="h-10 w-10 text-red-500" />

        <h2 className="text-xl font-bold">
          Access Denied
        </h2>

        <p className="text-sm text-muted-foreground">
          Only administrators can access this page.
        </p>

        <Link
          href="/dashboard"
          className="rounded-lg bg-emerald-600 px-5 py-2 text-sm font-medium text-white"
        >
          Back to Dashboard
        </Link>
      </div>
    );
  }

  // Product loading
  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Product Management
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage all active and inactive products.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => void fetchProducts()}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <Link
            href="/dashboard/admin/products/new"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
          >
            <Plus size={18} />
            Add Product
          </Link>
        </div>
      </div>

      {/* Notifications */}
      {error && (
        <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      {success && (
        <div className="flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
          <CheckCircle size={18} className="mt-0.5 shrink-0" />
          {success}
        </div>
      )}

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border bg-white p-5">
          <Package className="text-emerald-600" size={25} />
          <p className="mt-3 text-sm text-slate-500">
            Total Products
          </p>
          <h2 className="mt-1 text-3xl font-bold">
            {products.length}
          </h2>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <CheckCircle className="text-emerald-600" size={25} />
          <p className="mt-3 text-sm text-slate-500">
            Active Products
          </p>
          <h2 className="mt-1 text-3xl font-bold">
            {products.filter((p) => p.isActive).length}
          </h2>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <Star className="text-amber-500" size={25} />
          <p className="mt-3 text-sm text-slate-500">
            Featured Products
          </p>
          <h2 className="mt-1 text-3xl font-bold">
            {products.filter((p) => p.isFeatured).length}
          </h2>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="flex flex-col gap-3 rounded-xl border bg-white p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute top-1/2 left-3 -translate-y-1/2 text-slate-400"
          />

          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search product name or slug..."
            className="w-full rounded-lg border py-2.5 pr-3 pl-10 text-sm outline-none focus:border-emerald-500"
          />
        </div>

        <select
          value={selectedCategory}
          onChange={(e) => {
            setSelectedCategory(e.target.value);
            setCurrentPage(1);
          }}
          className="rounded-lg border bg-white px-3 py-2.5 text-sm outline-none focus:border-emerald-500"
        >
          <option value="all">All Categories</option>

          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </div>

      {/* Product Table */}
      <div className="overflow-hidden rounded-xl border bg-white">
        <div className="flex items-center justify-between border-b p-4">
          <h2 className="font-semibold text-slate-800">
            All Products
          </h2>

          <span className="text-sm text-slate-500">
            {filteredProducts.length} products
          </span>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="flex flex-col items-center gap-3 p-12 text-center">
            <Boxes size={40} className="text-slate-300" />

            <p className="font-medium text-slate-700">
              No products found
            </p>

            <p className="text-sm text-slate-500">
              Try changing your search or category filter.
            </p>

            {products.length === 0 && (
              <Link
                href="/dashboard/admin/products/new"
                className="mt-2 inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                <Plus size={16} />
                Add Your First Product
              </Link>
            )}
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-262.5 text-left text-sm">
                <thead className="bg-slate-50 text-xs text-slate-500 uppercase">
                  <tr>
                    <th className="px-5 py-4">Product</th>
                    <th className="px-5 py-4">Category</th>
                    <th className="px-5 py-4">Price</th>
                    <th className="px-5 py-4">Stock</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Featured</th>
                    <th className="px-5 py-4">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y">
                  {paginatedProducts.map((product) => {
                    const productId = String(product._id);
                    const isUpdating = updatingId === productId;

                    return (
                      <tr
                        key={productId}
                        className="hover:bg-slate-50"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                              <Image
                                src={product.image}
                                alt={product.name}
                                fill
                                sizes="48px"
                                unoptimized
                                className="object-cover"
                              />
                            </div>

                            <div>
                              <p className="font-semibold text-slate-800">
                                {product.name}
                              </p>
                              <p className="text-xs text-slate-400">
                                {product.slug}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4 text-slate-600">
                          {product.categoryName}
                        </td>

                        <td className="px-5 py-4">
                          <p className="font-semibold text-slate-800">
                            ৳{product.discountPrice ?? product.price}
                          </p>

                          {product.discountPrice != null && (
                            <p className="text-xs text-slate-400 line-through">
                              ৳{product.price}
                            </p>
                          )}
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={
                              product.stock > 0
                                ? "font-medium text-emerald-600"
                                : "font-medium text-red-500"
                            }
                          >
                            {product.stock} {product.unit}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                              product.isActive
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-red-50 text-red-600"
                            }`}
                          >
                            {product.isActive ? "Active" : "Inactive"}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <span className="inline-flex items-center gap-1">
                            <Star
                              size={14}
                              className={
                                product.isFeatured
                                  ? "fill-amber-400 text-amber-500"
                                  : "text-slate-300"
                              }
                            />
                            {product.isFeatured ? "Yes" : "No"}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                void handleStatusChange(product)
                              }
                              disabled={isUpdating}
                              className={`inline-flex items-center gap-1 rounded-lg px-3 py-2 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-50 ${
                                product.isActive
                                  ? "bg-red-50 text-red-600 hover:bg-red-100"
                                  : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                              }`}
                            >
                              {isUpdating ? (
                                <Loader2
                                  size={14}
                                  className="animate-spin"
                                />
                              ) : product.isActive ? (
                                <XCircle size={14} />
                              ) : (
                                <CheckCircle size={14} />
                              )}

                              {product.isActive
                                ? "Deactivate"
                                : "Activate"}
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                void handleFeaturedChange(product)
                              }
                              disabled={isUpdating}
                              className="rounded-lg border px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                            >
                              {product.isFeatured
                                ? "Remove Featured"
                                : "Make Featured"}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex flex-col gap-3 border-t px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-slate-500">
                Showing{" "}
                <span className="font-semibold text-slate-800">
                  {startItem}
                </span>{" "}
                to{" "}
                <span className="font-semibold text-slate-800">
                  {endItem}
                </span>{" "}
                of{" "}
                <span className="font-semibold text-slate-800">
                  {filteredProducts.length}
                </span>{" "}
                products
              </p>

              <div className="flex flex-wrap items-center gap-1">
                <button
                  type="button"
                  onClick={() =>
                    setCurrentPage((page) => Math.max(1, page - 1))
                  }
                  disabled={safeCurrentPage <= 1}
                  className="inline-flex h-9 items-center gap-1 rounded-lg border px-3 text-sm hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={16} />
                  Previous
                </button>

                {Array.from(
                  { length: totalPages },
                  (_, index) => index + 1
                ).map((page) => (
                  <button
                    key={page}
                    type="button"
                    onClick={() => setCurrentPage(page)}
                    className={`h-9 min-w-9 rounded-lg border px-3 text-sm ${
                      safeCurrentPage === page
                        ? "border-emerald-600 bg-emerald-600 text-white"
                        : "hover:bg-slate-50"
                    }`}
                  >
                    {page}
                  </button>
                ))}

                <button
                  type="button"
                  onClick={() =>
                    setCurrentPage((page) =>
                      Math.min(totalPages, page + 1)
                    )
                  }
                  disabled={safeCurrentPage >= totalPages}
                  className="inline-flex h-9 items-center gap-1 rounded-lg border px-3 text-sm hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

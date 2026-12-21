"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import {
  Search,
  Plus,
  Package,
  RefreshCw,
  Loader2,
  AlertCircle,
  Pencil,
  Boxes,
} from "lucide-react"

import { getManagerProducts } from "@/lib/product-api"
import { getActiveCategories } from "@/lib/category-api"

import type { Product } from "@/types/product"
import type { Category } from "@/lib/category-api"

export default function ManagerProductsPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])

  const [search, setSearch] = useState("")
  const [category, setCategory] = useState("all")

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  // Refresh trigger
  const [reloadKey, setReloadKey] = useState(0)

  // Fetch products and categories
  useEffect(() => {
    let cancelled = false

    const fetchData = async () => {
      try {
        setError("")

        const [productData, categoryData] = await Promise.all([
          getManagerProducts(),
          getActiveCategories(),
        ])

        if (cancelled) return

        setProducts(productData)
        setCategories(categoryData)
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Failed to load products."
          )
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    void fetchData()

    return () => {
      cancelled = true
    }
  }, [reloadKey])

  // Search and category filtering
  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const searchTerm = search.toLowerCase()

      const matchesSearch =
        product.name.toLowerCase().includes(searchTerm) ||
        product.slug.toLowerCase().includes(searchTerm)

      const selectedCategoryName = categories.find(
        (item) => item._id === category
      )?.name

      const matchesCategory =
        category === "all" ||
        product.categoryId === category ||
        product.categoryName === selectedCategoryName

      return matchesSearch && matchesCategory
    })
  }, [products, search, category, categories])

  // Product statistics
  const totalStock = products.reduce(
    (total, product) => total + product.stock,
    0
  )

  const lowStock = products.filter(
    (product) => product.stock > 0 && product.stock <= 10
  ).length

  // Loading state
  if (loading) {
    return (
      <div className="flex min-h-100 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="space-y-6 p-4 md:p-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Product Management
          </h1>

          <p className="mt-1 text-sm text-muted-foreground">
            Manage products available in your store.
          </p>
        </div>

        <div className="flex gap-2">
          {/* Refresh Button */}
          <button
            type="button"
            disabled={loading}
            onClick={() => {
              setLoading(true)
              setReloadKey((key) => key + 1)
            }}
            className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium hover:bg-muted disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>

          {/* Add Product */}
          <Link
            href="/dashboard/store-manager/products/new"
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
          >
            <Plus className="h-4 w-4" />
            Add Product
          </Link>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="flex items-start gap-3 rounded-lg border border-red-300 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />

          <div>
            <p className="font-semibold">Unable to load products</p>
            <p>{error}</p>
          </div>
        </div>
      )}

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {/* Total Products */}
        <div className="rounded-xl border bg-card p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">Total Products</p>

            <Package className="h-5 w-5 text-primary" />
          </div>

          <p className="mt-3 text-3xl font-bold">{products.length}</p>
        </div>

        {/* Total Stock */}
        <div className="rounded-xl border bg-card p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">Total Stock</p>

            <Boxes className="h-5 w-5 text-primary" />
          </div>

          <p className="mt-3 text-3xl font-bold">{totalStock}</p>
        </div>

        {/* Low Stock */}
        <div className="rounded-xl border bg-card p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">Low Stock Items</p>

            <AlertCircle className="h-5 w-5 text-amber-500" />
          </div>

          <p className="mt-3 text-3xl font-bold">{lowStock}</p>
        </div>
      </div>

      {/* Search and Category Filter */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search product name or slug..."
            className="h-10 w-full rounded-lg border bg-background pr-3 pl-10 text-sm outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="h-10 rounded-lg border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary"
        >
          <option value="all">All Categories</option>

          {categories.map((item) => (
            <option key={item._id} value={item._id}>
              {item.name}
            </option>
          ))}
        </select>
      </div>

      {/* Product Table */}
      <div className="overflow-hidden rounded-xl border bg-card">
        <div className="border-b px-5 py-4">
          <h2 className="font-semibold">Your Store Products</h2>

          <p className="mt-1 text-sm text-muted-foreground">
            Showing {filteredProducts.length} of {products.length} products
          </p>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <Package className="mx-auto h-10 w-10 text-muted-foreground" />

            <h3 className="mt-3 font-semibold">No products found</h3>

            <p className="mt-1 text-sm text-muted-foreground">
              Try another search or add a new product.
            </p>

            <Link
              href="/dashboard/store-manager/products/new"
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm text-primary-foreground"
            >
              <Plus className="h-4 w-4" />
              Add Product
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-187.5 text-left text-sm">
              <thead className="bg-muted/50 text-muted-foreground">
                <tr>
                  <th className="px-5 py-3 font-medium">Product</th>

                  <th className="px-5 py-3 font-medium">Category</th>

                  <th className="px-5 py-3 font-medium">Price</th>

                  <th className="px-5 py-3 font-medium">Stock</th>

                  <th className="px-5 py-3 font-medium">Availability</th>

                  <th className="px-5 py-3 text-right font-medium">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y">
                {filteredProducts.map((product) => (
                  <tr key={product._id} className="hover:bg-muted/30">
                    {/* Product */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-muted">
                          {product.image ? (
                            <Image
                              src={product.image}
                              alt={product.name}
                              fill
                              sizes="48px"
                              className="object-cover"
                              unoptimized
                            />
                          ) : (
                            <Package className="m-auto h-6 w-6" />
                          )}
                        </div>

                        <div>
                          <p className="font-semibold">{product.name}</p>

                          <p className="text-xs text-muted-foreground">
                            {product.slug}
                          </p>
                        </div>
                      </div>
                    </td>
                    {/* Category */}
                    <td className="px-5 py-4">
                      {product.categoryName ||
                        categories.find(
                          (item) => item._id === product.categoryId
                        )?.name ||
                        "Uncategorized"}
                    </td>

                    {/* Price */}
                    <td className="px-5 py-4">
                      <div className="font-semibold">
                        ৳{product.discountPrice ?? product.price}
                      </div>

                      {product.discountPrice !== null &&
                        product.discountPrice !== undefined && (
                          <span className="text-xs text-muted-foreground line-through">
                            ৳{product.price}
                          </span>
                        )}
                    </td>

                    {/* Stock */}
                    <td className="px-5 py-4">
                      <span
                        className={
                          product.stock <= 0
                            ? "font-semibold text-red-600"
                            : product.stock <= 10
                              ? "font-semibold text-amber-600"
                              : "font-medium text-green-600"
                        }
                      >
                        {product.stock} {product.unit}
                      </span>
                    </td>

                    {/* Availability */}
                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                          product.stock > 0
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {product.stock > 0 ? "In Stock" : "Out of Stock"}
                      </span>
                    </td>

                    {/* Edit Action */}
                    <td className="px-5 py-4 text-right">
                      <Link
                        href={`/dashboard/store-manager/products/${product._id}/edit`}
                        className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium hover:bg-muted"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

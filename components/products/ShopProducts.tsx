
"use client"

import { useEffect, useState } from "react"
import {
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react"

import {
  usePathname,
  useRouter,
  useSearchParams,
} from "next/navigation"

import toast from "react-hot-toast"

import type { Product } from "@/types/product"
import { getAllProducts } from "@/lib/product-api"
import ProductCard from "../dashboard/ProductCard"

const API_URL = process.env.NEXT_PUBLIC_API_URL
const PRODUCTS_PER_PAGE = 8

type Category = {
  _id: string
  name: string
  slug: string
  isActive: boolean
}

type WishlistItem = {
  productId: string
}

const INITIAL_PAGINATION = {
  total: 0,
  page: 1,
  limit: PRODUCTS_PER_PAGE,
  totalPages: 0,
}

export default function ShopProducts() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  // Products
  const [products, setProducts] = useState<Product[]>([])

  // Categories
  const [categories, setCategories] = useState<Category[]>([])
  const [categoryLoading, setCategoryLoading] = useState(true)
  const [categoryError, setCategoryError] = useState("")

  // Category directly from URL
  const category = searchParams.get("category") || "all"

  // Filters
  const [search, setSearch] = useState("")
  const [minPrice, setMinPrice] = useState("")
  const [maxPrice, setMaxPrice] = useState("")
  const [inStockOnly, setInStockOnly] = useState(false)
  const [sortBy, setSortBy] = useState("newest")

  // Pagination
  const [pagination, setPagination] = useState(INITIAL_PAGINATION)

  const [pageState, setPageState] = useState({
    page: 1,
    filterKey: "",
  })

  // Loading and Error
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [retryKey, setRetryKey] = useState(0)

  // Wishlist
  const [wishlistIds, setWishlistIds] = useState<string[]>([])
  const [wishlistLoadingId, setWishlistLoadingId] = useState("")

  // Filter Key
  const filterKey = JSON.stringify({
    search,
    category,
    minPrice,
    maxPrice,
    inStockOnly,
    sortBy,
  })

  const currentPage =
    pageState.filterKey === filterKey ? pageState.page : 1

  // Change Category and Update URL
  const handleCategoryChange = (slug: string) => {
    const params = new URLSearchParams(searchParams.toString())

    if (slug === "all") {
      params.delete("category")
    } else {
      params.set("category", slug)
    }

    const query = params.toString()

    router.replace(
      query ? `${pathname}?${query}` : pathname,
      { scroll: false }
    )
  }

  // Fetch Categories
  useEffect(() => {
    let active = true

    const fetchCategories = async () => {
      try {
        if (!API_URL) {
          throw new Error("API URL is not configured.")
        }

        const response = await fetch(`${API_URL}/api/categories`, {
          cache: "no-store",
        })

        const result = await response.json()

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Failed to fetch categories."
          )
        }

        if (!Array.isArray(result.data)) {
          throw new Error("Invalid categories API response.")
        }

        if (active) {
          setCategories(result.data)
          setCategoryError("")
        }
      } catch (err) {
        if (!active) return

        console.error("Categories API Error:", err)

        setCategoryError(
          err instanceof Error
            ? err.message
            : "Failed to load categories."
        )
      } finally {
        if (active) {
          setCategoryLoading(false)
        }
      }
    }

    void fetchCategories()

    return () => {
      active = false
    }
  }, [])

  // Fetch Products
  useEffect(() => {
    let active = true

    const fetchProducts = async () => {
      if (categoryLoading) return

      setLoading(true)
      setError("")

      try {
        const selectedCategory =
          category === "all"
            ? "all"
            : categories.find(
                (item) => item.slug === category
              )?.name || category

        const result = await getAllProducts({
          page: currentPage,
          limit: PRODUCTS_PER_PAGE,
          search: search.trim() || undefined,
          category: selectedCategory,
          minPrice:
            minPrice !== "" ? Number(minPrice) : undefined,
          maxPrice:
            maxPrice !== "" ? Number(maxPrice) : undefined,
          inStockOnly,
          sortBy: sortBy === "name" ? "name-asc" : sortBy,
        })

        if (!active) return

        if (!result || !Array.isArray(result.data)) {
          throw new Error("Invalid products API response.")
        }

        if (!result.pagination) {
          throw new Error("Pagination data is missing.")
        }

        setProducts(result.data)
        setPagination(result.pagination)
      } catch (err) {
        if (!active) return

        console.error("Shop Products Error:", err)

        setError(
          err instanceof Error
            ? err.message
            : "Failed to load products."
        )

        setProducts([])
        setPagination(INITIAL_PAGINATION)
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    const timer = setTimeout(
      () => void fetchProducts(),
      search.trim() ? 350 : 0
    )

    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [
    currentPage,
    search,
    category,
    categories,
    categoryLoading,
    minPrice,
    maxPrice,
    inStockOnly,
    sortBy,
    retryKey,
  ])

  // Fetch Wishlist
  useEffect(() => {
    let active = true

    const loadWishlist = async () => {
      if (!API_URL) return

      try {
        const response = await fetch(`${API_URL}/api/wishlist`, {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        })

        const result = await response.json()

        if (!active || !response.ok || !result.success) {
          return
        }

        const items: WishlistItem[] = result.data?.items || []

        setWishlistIds(
          items.map((item) => String(item.productId))
        )
      } catch (error) {
        console.error("Wishlist Fetch Error:", error)
      }
    }

    void loadWishlist()

    return () => {
      active = false
    }
  }, [])

  // Toggle Wishlist
  const handleToggleWishlist = async (productId: string) => {
    if (!API_URL || wishlistLoadingId) return

    setWishlistLoadingId(productId)

    const alreadyAdded = wishlistIds.includes(productId)

    try {
      const response = await fetch(
        alreadyAdded
          ? `${API_URL}/api/wishlist/remove/${productId}`
          : `${API_URL}/api/wishlist/add`,
        {
          method: alreadyAdded ? "DELETE" : "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          ...(!alreadyAdded && {
            body: JSON.stringify({ productId }),
          }),
        }
      )

      const result = await response.json()

      if (response.status === 401 || response.status === 403) {
        router.replace("/account-blocked")
        return
      }

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Wishlist update failed."
        )
      }

      setWishlistIds((previous) =>
        alreadyAdded
          ? previous.filter((id) => id !== productId)
          : [...previous, productId]
      )

      toast.success(
        alreadyAdded
          ? "Removed from wishlist!"
          : "Added to wishlist!"
      )
    } catch (err) {
      console.error("Wishlist Update Error:", err)

      toast.error(
        err instanceof Error
          ? err.message
          : "Something went wrong!"
      )
    } finally {
      setWishlistLoadingId("")
    }
  }

  // Change Page
  const changePage = (page: number) => {
    if (page < 1 || page > pagination.totalPages) return

    setPageState({
      page,
      filterKey,
    })
  }

  // Retry Products
  const handleRetry = () => {
    setRetryKey((previous) => previous + 1)
  }

  // Retry Categories
  const handleCategoryRetry = () => {
    window.location.reload()
  }

  // Clear Filters
  const clearFilters = () => {
    setSearch("")
    setMinPrice("")
    setMaxPrice("")
    setInStockOnly(false)
    setSortBy("newest")

    setPageState({
      page: 1,
      filterKey: "",
    })

    router.replace(pathname, { scroll: false })
  }

  const selectedCategoryName =
    categories.find((item) => item.slug === category)?.name

  return (
    <div>
      {/* Search */}
      <div className="relative mb-6">
        <Search className="absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-slate-400" />

        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search products, stores, categories..."
          className="w-full rounded-xl border border-slate-200 bg-white py-4 pr-4 pl-12 text-sm transition outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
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
              onChange={(e) =>
                handleCategoryChange(e.target.value)
              }
              disabled={categoryLoading}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-emerald-500 disabled:cursor-wait disabled:bg-slate-100"
            >
              <option value="all">
                {categoryLoading
                  ? "Loading categories..."
                  : "All Categories"}
              </option>

              {categories.map((item) => (
                <option key={item._id} value={item.slug}>
                  {item.name}
                </option>
              ))}
            </select>

            {categoryError && (
              <div className="mt-2 text-xs text-red-500">
                {categoryError}

                <button
                  type="button"
                  onClick={handleCategoryRetry}
                  className="ml-2 font-semibold underline"
                >
                  Reload
                </button>
              </div>
            )}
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
          {category === "all"
            ? "All Products"
            : selectedCategoryName || "Filtered Products"}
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
        <div className="rounded-2xl border border-red-200 bg-white px-4 py-16 text-center">
          <p className="text-sm text-red-500">{error}</p>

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
                isWishlisted={wishlistIds.includes(
                  String(product._id)
                )}
                wishlistLoading={
                  wishlistLoadingId === String(product._id)
                }
                onToggleWishlist={handleToggleWishlist}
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
  )
}

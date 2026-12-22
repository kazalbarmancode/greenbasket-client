"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import {
  ArrowLeft,
  Minus,
  Plus,
  ShoppingBag,
  ShoppingCart,
  Trash2,
  Loader2,
  AlertCircle,
  RefreshCw,
  PackageX,
  ArrowRight,
} from "lucide-react"
import toast from "react-hot-toast"

const API_URL = process.env.NEXT_PUBLIC_API_URL
const CHECKOUT_URL = "/dashboard/customer/checkout"
const SHOP_URL = "/shop"

interface CartItem {
  productId: string
  name: string
  image?: string
  price: number
  discountPrice?: number | null
  quantity: number
  stock: number
  availability?: boolean
  itemSubtotal?: number
  itemDiscount?: number
  itemTotal?: number
}

interface CartData {
  items: CartItem[]
  subtotal: number
  totalDiscount: number
  totalAmount: number
  totalItems?: number
}

interface ApiResponse {
  success?: boolean
  message?: string
  data?: unknown
  cart?: CartData
  items?: CartItem[]
}

const toNumber = (value: unknown, fallback = 0): number => {
  const number = Number(value)
  return Number.isFinite(number) ? number : fallback
}

function getToken(): string | null {
  if (typeof window === "undefined") return null

  return (
    localStorage.getItem("token") ||
    localStorage.getItem("jwt") ||
    localStorage.getItem("accessToken")
  )
}

function getHeaders(): HeadersInit {
  const token = getToken()

  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  }
}

async function readResponse(response: Response): Promise<ApiResponse> {
  const contentType = response.headers.get("content-type") || ""

  if (!contentType.includes("application/json")) {
    await response.text()

    throw new Error(
      response.status === 404
        ? "Cart API route not found. Check your backend routes and API URL."
        : `Invalid server response (HTTP ${response.status}).`
    )
  }

  const result = (await response.json()) as ApiResponse

  if (!response.ok || result.success === false) {
    throw new Error(
      result.message || `Request failed (HTTP ${response.status}).`
    )
  }

  return result
}

function getCartData(result: ApiResponse): CartData {
  const data = result.data as
    (CartData & { cart?: CartData }) | { cart?: CartData } | undefined

  const cart =
    (data && "cart" in data ? data.cart : data) ||
    result.cart ||
    (result.items ? result : undefined)

  if (!cart || !("items" in cart) || !Array.isArray(cart.items)) {
    throw new Error("Invalid cart response format.")
  }

  const items: CartItem[] = cart.items.map((item) => {
    const price = Math.max(0, toNumber(item.price))

    const discountPrice =
      item.discountPrice == null
        ? null
        : Math.max(0, toNumber(item.discountPrice))

    const unitPrice =
      discountPrice !== null && discountPrice < price ? discountPrice : price

    const quantity = Math.max(1, toNumber(item.quantity, 1))
    const stock = Math.max(0, toNumber(item.stock))

    const itemSubtotal =
      item.itemSubtotal != null ? toNumber(item.itemSubtotal) : price * quantity

    const itemDiscount =
      item.itemDiscount != null
        ? toNumber(item.itemDiscount)
        : Math.max(0, (price - unitPrice) * quantity)

    const itemTotal =
      item.itemTotal != null
        ? toNumber(item.itemTotal)
        : Math.max(0, itemSubtotal - itemDiscount)

    return {
      ...item,
      productId: String(item.productId),
      name: item.name || "Unnamed Product",
      price,
      discountPrice,
      quantity,
      stock,
      itemSubtotal,
      itemDiscount,
      itemTotal,
    }
  })

  const subtotal = toNumber(
    cart.subtotal,
    items.reduce((sum, item) => sum + item.itemSubtotal!, 0)
  )

  const totalDiscount = toNumber(
    cart.totalDiscount,
    items.reduce((sum, item) => sum + item.itemDiscount!, 0)
  )

  const totalAmount = toNumber(
    cart.totalAmount,
    Math.max(0, subtotal - totalDiscount)
  )

  return {
    items,
    subtotal,
    totalDiscount,
    totalAmount,
    totalItems: items.reduce((sum, item) => sum + item.quantity, 0),
  }
}

export default function CustomerCartPage() {
  const [cart, setCart] = useState<CartData>({
    items: [],
    subtotal: 0,
    totalDiscount: 0,
    totalAmount: 0,
    totalItems: 0,
  })

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [updatingProduct, setUpdatingProduct] = useState<string | null>(null)
  const [removingProduct, setRemovingProduct] = useState<string | null>(null)

  const fetchCart = useCallback(async () => {
    if (!API_URL) {
      setError("NEXT_PUBLIC_API_URL is not configured.")
      setLoading(false)
      return
    }

    try {
      const response = await fetch(`${API_URL}/api/cart`, {
        method: "GET",
        headers: getHeaders(),
        credentials: "include",
        cache: "no-store",
      })

      const result = await readResponse(response)
      const cartData = getCartData(result)

      setCart(cartData)
      setError("")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load your cart.")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let cancelled = false

    const loadCart = async () => {
      if (!API_URL) {
        if (!cancelled) {
          setError("NEXT_PUBLIC_API_URL is not configured.")
          setLoading(false)
        }
        return
      }

      try {
        const response = await fetch(`${API_URL}/api/cart`, {
          method: "GET",
          headers: getHeaders(),
          credentials: "include",
          cache: "no-store",
        })

        const result = await readResponse(response)
        const cartData = getCartData(result)

        if (!cancelled) {
          setCart(cartData)
          setError("")
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Unable to load your cart."
          )
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    void loadCart()

    return () => {
      cancelled = true
    }
  }, [])

  const unavailableItems = useMemo(
    () =>
      cart.items.filter(
        (item) =>
          item.availability === false ||
          item.stock <= 0 ||
          item.quantity > item.stock
      ),
    [cart.items]
  )

  const canCheckout = cart.items.length > 0 && unavailableItems.length === 0

  const formatPrice = (amount: number) => `৳${toNumber(amount).toFixed(2)}`

  const updateQuantity = async (productId: string, newQuantity: number) => {
    if (!API_URL || newQuantity < 1) return

    const item = cart.items.find((product) => product.productId === productId)

    if (!item) return

    if (item.stock <= 0) {
      toast.error("This product is currently out of stock.")
      return
    }

    if (newQuantity > item.stock) {
      toast.error(`Only ${item.stock} items are available.`)
      return
    }

    try {
      setUpdatingProduct(productId)

      const response = await fetch(
        `${API_URL}/api/cart/update/${encodeURIComponent(productId)}`,
        {
          method: "PATCH",
          headers: getHeaders(),
          credentials: "include",
          body: JSON.stringify({ quantity: newQuantity }),
        }
      )

      await readResponse(response)
      await fetchCart()

      toast.success("Cart quantity updated successfully!")
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Unable to update quantity."
      )
    } finally {
      setUpdatingProduct(null)
    }
  }

  const removeItem = async (productId: string) => {
    if (!API_URL) {
      toast.error("API URL is not configured.")
      return
    }

    try {
      setRemovingProduct(productId)

      const response = await fetch(
        `${API_URL}/api/cart/remove/${encodeURIComponent(productId)}`,
        {
          method: "DELETE",
          headers: getHeaders(),
          credentials: "include",
        }
      )

      await readResponse(response)
      await fetchCart()

      toast.success("Product removed from cart!")
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Unable to remove product."
      )
    } finally {
      setRemovingProduct(null)
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-[65vh] items-center justify-center px-4">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-9 w-9 animate-spin text-green-600" />
          <p className="text-sm font-medium text-gray-500">
            Loading your cart...
          </p>
        </div>
      </main>
    )
  }

  if (error) {
    return (
      <main className="mx-auto flex min-h-[65vh] max-w-3xl items-center justify-center px-4">
        <div className="w-full rounded-2xl border border-red-100 bg-white p-8 text-center shadow-sm">
          <AlertCircle className="mx-auto mb-4 h-12 w-12 text-red-500" />

          <h2 className="text-xl font-bold text-gray-900">
            Unable to load cart
          </h2>

          <p className="mt-2 text-sm text-red-600">{error}</p>

          <button
            type="button"
            onClick={() => {
              setLoading(true)
              void fetchCart()
            }}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-green-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-700"
          >
            <RefreshCw className="h-4 w-4" />
            Try Again
          </button>
        </div>
      </main>
    )
  }

  if (cart.items.length === 0) {
    return (
      <main className="mx-auto flex min-h-[70vh] max-w-3xl items-center justify-center px-4 py-12">
        <div className="w-full rounded-3xl border border-gray-100 bg-white px-6 py-12 text-center shadow-sm">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-50">
            <ShoppingCart className="h-10 w-10 text-green-600" />
          </div>

          <h1 className="mt-6 text-2xl font-bold text-gray-900">
            Your cart is empty
          </h1>

          <p className="mx-auto mt-2 max-w-sm text-sm text-gray-500">
            You haven&apos;t added any products to your shopping cart yet.
          </p>

          <Link
            href={SHOP_URL}
            className="mt-7 inline-flex items-center gap-2 rounded-xl bg-green-600 px-6 py-3 font-semibold text-white transition hover:bg-green-700"
          >
            <ShoppingBag className="h-5 w-5" />
            Explore Products
          </Link>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-gray-50/70 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <Link
          href={SHOP_URL}
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-green-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Continue Shopping
        </Link>

        <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-gray-900">
              Shopping Cart
            </h1>
            <p className="mt-2 text-sm text-gray-500">
              Review your products before checkout.
            </p>
          </div>

          <span className="rounded-full bg-green-100 px-4 py-2 text-sm font-semibold text-green-700">
            {cart.items.length}{" "}
            {cart.items.length === 1 ? "Product" : "Products"}
          </span>
        </div>

        {unavailableItems.length > 0 && (
          <div className="mb-6 flex gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4">
            <PackageX className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />

            <div>
              <p className="font-semibold text-amber-900">
                Please update your cart
              </p>
              <p className="mt-1 text-sm text-amber-800">
                Some products are unavailable or their quantities exceed
                available stock. Reduce the quantity or remove those products.
              </p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-3">
          <section className="space-y-4 lg:col-span-2">
            {cart.items.map((item) => {
              const isUnavailable =
                item.availability === false ||
                item.stock <= 0 ||
                item.quantity > item.stock

              const isUpdating = updatingProduct === item.productId
              const isRemoving = removingProduct === item.productId

              const unitPrice =
                item.discountPrice != null && item.discountPrice < item.price
                  ? item.discountPrice
                  : item.price

              const lineTotal = item.itemTotal ?? unitPrice * item.quantity

              return (
                <article
                  key={item.productId}
                  className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5"
                >
                  <div className="flex flex-col gap-4 sm:flex-row">
                    <div className="relative h-28 w-full shrink-0 overflow-hidden rounded-xl bg-gray-100 sm:h-28 sm:w-28">
                      {item.image ? (
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          sizes="112px"
                          className="object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center">
                          <ShoppingBag className="h-9 w-9 text-gray-300" />
                        </div>
                      )}
                    </div>

                    <div className="flex min-w-0 flex-1 flex-col justify-between gap-4">
                      <div className="flex flex-wrap justify-between gap-3">
                        <div>
                          <h2 className="font-semibold text-gray-900">
                            {item.name}
                          </h2>

                          <p className="mt-1 text-sm text-gray-500">
                            {formatPrice(unitPrice)} / unit
                          </p>

                          <p
                            className={`mt-2 text-xs font-semibold ${
                              isUnavailable ? "text-red-600" : "text-green-600"
                            }`}
                          >
                            {item.stock > 0
                              ? `${item.stock} available in stock`
                              : "Out of Stock"}
                          </p>

                          {item.quantity > item.stock && (
                            <p className="mt-1 text-xs font-medium text-red-600">
                              Cart quantity ({item.quantity}) exceeds stock (
                              {item.stock}).
                            </p>
                          )}

                          {item.availability === false && item.stock > 0 && (
                            <p className="mt-1 text-xs font-medium text-red-600">
                              This product is currently unavailable.
                            </p>
                          )}
                        </div>

                        <div className="text-right">
                          <p className="text-lg font-bold text-gray-900">
                            {formatPrice(lineTotal)}
                          </p>

                          {(item.itemDiscount ?? 0) > 0 && (
                            <p className="mt-1 text-xs text-green-600">
                              Saved {formatPrice(item.itemDiscount ?? 0)}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="inline-flex items-center rounded-xl border border-gray-200">
                          <button
                            type="button"
                            aria-label="Decrease quantity"
                            disabled={isUpdating || item.quantity <= 1}
                            onClick={() => {
                              const nextQuantity =
                                item.quantity > item.stock && item.stock > 0
                                  ? item.stock
                                  : item.quantity - 1

                              void updateQuantity(item.productId, nextQuantity)
                            }}
                            className="p-2.5 text-gray-600 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <Minus className="h-4 w-4" />
                          </button>

                          <span className="min-w-10 text-center text-sm font-semibold text-gray-900">
                            {isUpdating ? (
                              <Loader2 className="mx-auto h-4 w-4 animate-spin" />
                            ) : (
                              item.quantity
                            )}
                          </span>

                          <button
                            type="button"
                            aria-label="Increase quantity"
                            disabled={
                              isUpdating ||
                              isUnavailable ||
                              item.quantity >= item.stock
                            }
                            onClick={() =>
                              void updateQuantity(
                                item.productId,
                                item.quantity + 1
                              )
                            }
                            className="p-2.5 text-gray-600 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <Plus className="h-4 w-4" />
                          </button>
                        </div>

                        <button
                          type="button"
                          disabled={isRemoving || isUpdating}
                          onClick={() => void removeItem(item.productId)}
                          className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {isRemoving ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Trash2 className="h-4 w-4" />
                          )}
                          {isRemoving ? "Removing..." : "Remove"}
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              )
            })}
          </section>

          <aside className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6 lg:sticky lg:top-6">
            <h2 className="text-lg font-bold text-gray-900">Order Summary</h2>

            <div className="mt-6 space-y-4 text-sm">
              <div className="flex justify-between gap-3 text-gray-600">
                <span>Subtotal</span>
                <span className="font-medium text-gray-900">
                  {formatPrice(cart.subtotal)}
                </span>
              </div>

              <div className="flex justify-between gap-3 text-gray-600">
                <span>Discount</span>
                <span className="font-medium text-green-600">
                  -{formatPrice(cart.totalDiscount)}
                </span>
              </div>

              <div className="flex justify-between gap-3 text-gray-600">
                <span>Delivery Charge</span>
                <span className="font-medium text-gray-900">
                  Calculated at checkout
                </span>
              </div>

              <div className="border-t border-dashed border-gray-200 pt-4">
                <div className="flex justify-between gap-3">
                  <span className="font-bold text-gray-900">Total</span>
                  <span className="text-xl font-bold text-green-700">
                    {formatPrice(cart.totalAmount)}
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              disabled={!canCheckout}
              onClick={() => {
                window.location.href = CHECKOUT_URL
              }}
              className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-green-600 px-5 py-3.5 font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:bg-gray-300"
            >
              Proceed to Checkout
              <ArrowRight className="h-5 w-5" />
            </button>

            {!canCheckout && (
              <p className="mt-3 text-center text-xs text-red-600">
                Remove unavailable products or correct their quantities before
                checkout.
              </p>
            )}

            <p className="mt-4 text-center text-xs text-gray-400">
              Secure checkout · Fresh groceries delivered to your door
            </p>
          </aside>
        </div>
      </div>
    </main>
  )
}

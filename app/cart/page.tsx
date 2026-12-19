"use client"

import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ArrowLeft,
  Minus,
  Plus,
  ShoppingCart,
  Trash2,
  Loader2,
  ShoppingBag,
} from "lucide-react"
import Image from "next/image"

const API_URL = process.env.NEXT_PUBLIC_API_URL

interface CartItem {
  productId: string
  name: string
  slug: string
  image: string
  unit: string
  price: number
  discountPrice: number
  stock: number
  quantity: number
  itemSubtotal: number
  itemDiscount: number
  itemTotal: number
  availability: boolean
}

interface CartData {
  items: CartItem[]
  totalItems: number
  subtotal: number
  totalDiscount: number
  totalAmount: number
}

export default function CartPage() {
  const router = useRouter()

  const [cart, setCart] = useState<CartData | null>(null)
  const [loading, setLoading] = useState(true)
  const [updatingId, setUpdatingId] = useState<string | null>(null)
  const [error, setError] = useState("")

  const fetchCart = useCallback(async () => {
    try {
      setError("")

      if (!API_URL) {
        throw new Error("API URL is not configured")
      }

      const response = await fetch(`${API_URL}/api/cart`, {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      })

      const result = await response.json()

      if (response.status === 401) {
        router.push(`/sign-in?callbackURL=${encodeURIComponent("/cart")}`)
        return
      }

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to fetch cart")
      }

      setCart(result.data)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong")
    } finally {
      setLoading(false)
    }
  }, [router])
  useEffect(() => {
    let active = true

    const loadCart = async () => {
      try {
        setError("")

        if (!API_URL) {
          throw new Error("API URL is not configured")
        }

        const response = await fetch(`${API_URL}/api/cart`, {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        })

        const result = await response.json()

        if (!active) return

        if (response.status === 401) {
          router.push(`/sign-in?callbackURL=${encodeURIComponent("/cart")}`)
          return
        }

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Failed to fetch cart")
        }

        setCart(result.data)
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : "Something went wrong")
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    loadCart()

    return () => {
      active = false
    }
  }, [router])
  const updateQuantity = async (productId: string, quantity: number) => {
    if (!API_URL) return

    try {
      setUpdatingId(productId)
      setError("")

      const response = await fetch(`${API_URL}/api/cart/update/${productId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ quantity }),
      })

      const result = await response.json()

      if (response.status === 401) {
        router.push(`/sign-in?callbackURL=${encodeURIComponent("/cart")}`)
        return
      }

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to update quantity")
      }

      await fetchCart()
      window.dispatchEvent(new Event("cart-updated"))
    } catch (err) {
      setError(err instanceof Error ? err.message : "Quantity update failed")
    } finally {
      setUpdatingId(null)
    }
  }

  const removeItem = async (productId: string) => {
    if (!API_URL) return

    try {
      setUpdatingId(productId)
      setError("")

      const response = await fetch(`${API_URL}/api/cart/remove/${productId}`, {
        method: "DELETE",
        credentials: "include",
      })

      const result = await response.json()

      if (response.status === 401) {
        router.push(`/sign-in?callbackURL=${encodeURIComponent("/cart")}`)
        return
      }

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to remove product")
      }

      await fetchCart()
      window.dispatchEvent(new Event("cart-updated"))
    } catch (err) {
      setError(err instanceof Error ? err.message : "Remove failed")
    } finally {
      setUpdatingId(null)
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="animate-spin text-emerald-600" size={35} />
      </div>
    )
  }

  if (error && !cart) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-20 text-center">
        <p className="mb-4 text-red-600">{error}</p>
        <button
          onClick={fetchCart}
          className="rounded-lg bg-emerald-600 px-5 py-3 text-white"
        >
          Try Again
        </button>
      </div>
    )
  }

  if (!cart || cart.items.length === 0) {
    return (
      <div className="mx-auto flex min-h-[65vh] max-w-5xl flex-col items-center justify-center px-4 text-center">
        <div className="mb-5 rounded-full bg-emerald-50 p-7">
          <ShoppingCart size={48} className="text-emerald-600" />
        </div>

        <h1 className="text-3xl font-bold text-slate-900">
          Your Cart is Empty
        </h1>

        <p className="mt-3 text-slate-500">
          Looks like you havent added anything to your cart yet.
        </p>

        <Link
          href="/shop"
          className="mt-7 flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 font-semibold text-white hover:bg-emerald-700"
        >
          <ShoppingBag size={19} />
          Continue Shopping
        </Link>
      </div>
    )
  }

  return (
    <main className="min-h-screen bg-slate-50 py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Link
          href="/shop"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-emerald-600"
        >
          <ArrowLeft size={17} />
          Continue Shopping
        </Link>

        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-slate-900">
            Shopping Cart
          </h1>

          <p className="mt-2 text-slate-500">
            You have {cart.totalItems} item(s) in your cart.
          </p>
        </div>

        {error && (
          <p className="mb-5 rounded-lg bg-red-50 p-3 text-sm text-red-600">
            {error}
          </p>
        )}

        <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
          {/* Cart Items */}
          <div className="space-y-4">
            {cart.items.map((item) => (
              <div
                key={item.productId}
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
              >
                <div className="flex flex-col gap-4 sm:flex-row">
                  <Link
                    href={`/shop/${item.slug}`}
                    className="h-28 w-full shrink-0 overflow-hidden rounded-xl bg-slate-100 sm:w-28"
                  >
                    <Image
                      src={item.image}
                      alt={item.name}
                      width={300}
                      height={300}
                      className="h-full w-full object-cover"
                      unoptimized
                    />
                  </Link>

                  <div className="flex flex-1 flex-col justify-between">
                    <div>
                      <Link
                        href={`/shop/${item.slug}`}
                        className="text-lg font-bold text-slate-800 hover:text-emerald-600"
                      >
                        {item.name}
                      </Link>

                      <p className="mt-1 text-sm text-slate-500">
                        Unit: {item.unit}
                      </p>

                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <span className="font-bold text-emerald-600">
                          ৳{item.discountPrice.toFixed(2)}
                        </span>

                        {item.discountPrice < item.price && (
                          <span className="text-sm text-slate-400 line-through">
                            ৳{item.price.toFixed(2)}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                      {/* Quantity */}
                      <div className="flex items-center overflow-hidden rounded-lg border border-slate-200">
                        <button
                          onClick={() =>
                            updateQuantity(item.productId, item.quantity - 1)
                          }
                          disabled={
                            item.quantity <= 1 || updatingId === item.productId
                          }
                          className="p-2 hover:bg-slate-100 disabled:opacity-40"
                        >
                          <Minus size={16} />
                        </button>

                        <span className="min-w-9 text-center text-sm font-bold">
                          {updatingId === item.productId ? (
                            <Loader2
                              size={15}
                              className="mx-auto animate-spin"
                            />
                          ) : (
                            item.quantity
                          )}
                        </span>

                        <button
                          onClick={() =>
                            updateQuantity(item.productId, item.quantity + 1)
                          }
                          disabled={
                            item.quantity >= item.stock ||
                            updatingId === item.productId
                          }
                          className="p-2 hover:bg-slate-100 disabled:opacity-40"
                        >
                          <Plus size={16} />
                        </button>
                      </div>

                      <div className="flex items-center gap-4">
                        <span className="font-bold text-slate-800">
                          ৳{item.itemTotal.toFixed(2)}
                        </span>

                        <button
                          onClick={() => removeItem(item.productId)}
                          disabled={updatingId === item.productId}
                          className="rounded-lg p-2 text-red-500 hover:bg-red-50 disabled:opacity-40"
                          title="Remove product"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Order Summary */}
          <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:sticky lg:top-24">
            <h2 className="text-xl font-bold text-slate-900">Order Summary</h2>

            <div className="mt-6 space-y-4 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span>৳{cart.subtotal.toFixed(2)}</span>
              </div>

              <div className="flex justify-between text-emerald-600">
                <span>Total Discount</span>
                <span>-৳{cart.totalDiscount.toFixed(2)}</span>
              </div>

              <div className="border-t border-slate-200 pt-4">
                <div className="flex justify-between text-base font-bold text-slate-900">
                  <span>Total</span>
                  <span>৳{cart.totalAmount.toFixed(2)}</span>
                </div>
              </div>
            </div>

            <button
              onClick={() => router.push("/checkout")}
              className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-4 font-bold text-white transition hover:bg-emerald-700 hover:shadow-lg"
            >
              Proceed to Checkout
              <ShoppingCart size={19} />
            </button>

            <p className="mt-4 text-center text-xs text-slate-400">
              Delivery charge will be calculated at checkout.
            </p>
          </aside>
        </div>
      </div>
    </main>
  )
}

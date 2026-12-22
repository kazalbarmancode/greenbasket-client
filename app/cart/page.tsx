
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Loader2,
  Minus,
  Plus,
  ShoppingBag,
  ShoppingCart,
  Trash2,
} from "lucide-react";
import Image from "next/image";

const API_URL = process.env.NEXT_PUBLIC_API_URL;
const CART_PAGE = "/cart";

interface CartItem {
  productId: string;
  name: string;
  image?: string;
  price: number;
  discountPrice?: number;
  quantity: number;
  stock: number;
  subtotal?: number;
}

interface CartData {
  items: CartItem[];
  subtotal?: number;
  discount?: number;
  deliveryCharge?: number;
  total?: number;
}

interface ApiResponse {
  success: boolean;
  message?: string;
  data?: CartData;
}

const formatPrice = (value: unknown) => {
  const amount = Number(value ?? 0);
  return Number.isFinite(amount) ? amount.toFixed(2) : "0.00";
};

export default function CustomerCartPage() {
  const router = useRouter();

  const [cart, setCart] = useState<CartData | null>(null);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  // Fetch cart
  const fetchCart = useCallback(
    async (showLoading = true) => {
      try {
        if (showLoading) {
          setLoading(true);
        }

        setError("");

        if (!API_URL) {
          throw new Error("API URL is not configured");
        }

        const response = await fetch(`${API_URL}/api/cart`, {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        });

        const result: ApiResponse = await response.json();

        if (response.status === 401) {
          router.push(
            `/signIn?callbackURL=${encodeURIComponent(CART_PAGE)}`
          );
          return;
        }

        if (!response.ok || !result.success || !result.data) {
          throw new Error(result.message || "Failed to fetch cart");
        }

        setCart(result.data);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Something went wrong"
        );
      } finally {
        setLoading(false);
      }
    },
    [router]
  );

  // Initial cart loading
  useEffect(() => {
    let cancelled = false;

    const loadCart = async () => {
      try {
        if (!API_URL) {
          throw new Error("API URL is not configured");
        }

        const response = await fetch(`${API_URL}/api/cart`, {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        });

        const result: ApiResponse = await response.json();

        if (cancelled) return;

        if (response.status === 401) {
          router.push(
            `/signIn?callbackURL=${encodeURIComponent(CART_PAGE)}`
          );
          return;
        }

        if (!response.ok || !result.success || !result.data) {
          throw new Error(result.message || "Failed to fetch cart");
        }

        setCart(result.data);
        setError("");
      } catch (err) {
        if (cancelled) return;

        setError(
          err instanceof Error ? err.message : "Something went wrong"
        );
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void loadCart();

    return () => {
      cancelled = true;
    };
  }, [router]);

  // Update quantity
  const updateQuantity = async (
    productId: string,
    quantity: number
  ) => {
    if (quantity < 1) return;

    try {
      setUpdatingId(productId);
      setError("");

      if (!API_URL) {
        throw new Error("API URL is not configured");
      }

      const response = await fetch(`${API_URL}/api/cart/${productId}`, {
        method: "PATCH",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ quantity }),
      });

      const result = await response.json();

      if (response.status === 401) {
        router.push(
          `/signIn?callbackURL=${encodeURIComponent(CART_PAGE)}`
        );
        return;
      }

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to update quantity");
      }

      await fetchCart(false);
      window.dispatchEvent(new Event("cart-updated"));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update quantity"
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // Remove cart item
  const removeItem = async (productId: string) => {
    try {
      setUpdatingId(productId);
      setError("");

      if (!API_URL) {
        throw new Error("API URL is not configured");
      }

      const response = await fetch(`${API_URL}/api/cart/${productId}`, {
        method: "DELETE",
        credentials: "include",
      });

      const result = await response.json();

      if (response.status === 401) {
        router.push(
          `/signIn?callbackURL=${encodeURIComponent(CART_PAGE)}`
        );
        return;
      }

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to remove item");
      }

      await fetchCart(false);
      window.dispatchEvent(new Event("cart-updated"));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to remove item"
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
        <Loader2 className="h-10 w-10 animate-spin text-green-600" />
        <p className="text-sm font-medium text-gray-500">
          Loading your cart...
        </p>
      </div>
    );
  }

  // Error state
  if (error && !cart) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
        <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-red-50">
          <ShoppingCart className="h-8 w-8 text-red-500" />
        </div>

        <h2 className="text-xl font-bold text-gray-900">
          Unable to Load Cart
        </h2>

        <p className="mt-2 max-w-md text-sm text-gray-500">
          {error}
        </p>

        <button
          onClick={() => void fetchCart()}
          disabled={loading}
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-green-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Loader2 className="h-4 w-4" />
          Try Again
        </button>
      </div>
    );
  }

  // Empty cart state
  if (!cart || cart.items.length === 0) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
        <div className="mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-green-50">
          <ShoppingBag className="h-12 w-12 text-green-600" />
        </div>

        <h2 className="text-2xl font-bold text-gray-900">
          Your Cart is Empty
        </h2>

        <p className="mt-3 max-w-md text-sm text-gray-500">
          Looks like you haven&apos;t added anything to your cart yet.
          Explore our fresh grocery products and start shopping!
        </p>

        <Link
          href="/shop"
          className="mt-7 inline-flex items-center gap-2 rounded-lg bg-green-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-green-700"
        >
          <ShoppingBag className="h-4 w-4" />
          Continue Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8">
        <Link
          href="/shop"
          className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-green-600"
        >
          <ArrowLeft className="h-4 w-4" />
          Continue Shopping
        </Link>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Shopping Cart
            </h1>
            <p className="mt-2 text-sm text-gray-500">
              Review your items before checkout.
            </p>
          </div>

          <div className="rounded-full bg-green-50 px-4 py-2 text-sm font-semibold text-green-700">
            {cart.items.length}{" "}
            {cart.items.length === 1 ? "Item" : "Items"}
          </div>
        </div>
      </div>

      {/* Inline error */}
      {error && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4">
          <p className="text-sm text-red-700">{error}</p>

          <button
            onClick={() => void fetchCart(false)}
            className="text-sm font-semibold text-red-700 underline"
          >
            Refresh Cart
          </button>
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Cart Items */}
        <div className="space-y-4 lg:col-span-2">
          {cart.items.map((item) => {
            const itemPrice = Number(
              item.discountPrice ?? item.price ?? 0
            );

            const itemSubtotal =
              item.subtotal != null
                ? Number(item.subtotal)
                : itemPrice * item.quantity;

            const isUpdating = updatingId === item.productId;

            return (
              <div
                key={item.productId}
                className="relative flex flex-col gap-4 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center"
              >
                {/* Product Image */}
                <div className="flex h-24 w-full shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gray-50 sm:w-24">
                  {item.image ? (
                    <Image
                      width={96}
                      height={96}
                      src={item.image}
                      alt={item.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <ShoppingBag className="h-9 w-9 text-gray-300" />
                  )}
                </div>

                {/* Product Information */}
                <div className="min-w-0 flex-1">
                  <h3 className="line-clamp-2 font-semibold text-gray-900">
                    {item.name}
                  </h3>

                  <p className="mt-2 text-sm font-semibold text-green-700">
                    ৳{formatPrice(itemPrice)}
                  </p>

                  <p className="mt-1 text-xs text-gray-500">
                    Available stock: {item.stock}
                  </p>
                </div>

                {/* Quantity Controls */}
                <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                  <div className="flex items-center rounded-lg border border-gray-200">
                    <button
                      onClick={() =>
                        updateQuantity(item.productId, item.quantity - 1)
                      }
                      disabled={isUpdating || item.quantity <= 1}
                      aria-label="Decrease quantity"
                      className="flex h-9 w-9 items-center justify-center text-gray-600 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Minus className="h-4 w-4" />
                    </button>

                    <span className="min-w-9 text-center text-sm font-semibold">
                      {isUpdating ? (
                        <Loader2 className="mx-auto h-4 w-4 animate-spin" />
                      ) : (
                        item.quantity
                      )}
                    </span>

                    <button
                      onClick={() =>
                        updateQuantity(item.productId, item.quantity + 1)
                      }
                      disabled={
                        isUpdating || item.quantity >= item.stock
                      }
                      aria-label="Increase quantity"
                      className="flex h-9 w-9 items-center justify-center text-gray-600 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>

                  <p className="font-bold text-gray-900">
                    ৳{formatPrice(itemSubtotal)}
                  </p>

                  <button
                    onClick={() => removeItem(item.productId)}
                    disabled={isUpdating}
                    className="inline-flex items-center gap-1 text-xs font-medium text-red-500 transition hover:text-red-700 disabled:opacity-50"
                  >
                    {isUpdating ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="h-3.5 w-3.5" />
                    )}
                    Remove
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Order Summary */}
        <div className="h-fit rounded-2xl border border-gray-200 bg-white p-6 shadow-sm lg:sticky lg:top-24">
          <h2 className="text-lg font-bold text-gray-900">
            Order Summary
          </h2>

          <div className="mt-6 space-y-4 text-sm">
            <div className="flex justify-between text-gray-600">
              <span>Subtotal</span>
              <span>
                ৳{formatPrice(cart.subtotal)}
              </span>
            </div>

            <div className="flex justify-between text-gray-600">
              <span>Discount</span>
              <span className="font-medium text-green-600">
                -৳{formatPrice(cart.discount)}
              </span>
            </div>

            <div className="flex justify-between text-gray-600">
              <span>Delivery Charge</span>
              <span>
                ৳{formatPrice(cart.deliveryCharge)}
              </span>
            </div>

            <div className="border-t border-dashed border-gray-200 pt-4">
              <div className="flex justify-between text-base font-bold text-gray-900">
                <span>Total</span>
                <span className="text-green-700">
                  ৳{formatPrice(cart.total)}
                </span>
              </div>
            </div>
          </div>

          <Link
            href="/checkout"
            className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-green-600 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-green-700"
          >
            Proceed to Checkout
            <ArrowLeft className="h-4 w-4 rotate-180" />
          </Link>

          <p className="mt-4 text-center text-xs text-gray-400">
            Secure checkout · Fresh groceries delivered to your door
          </p>
        </div>
      </div>
    </div>
  );
}

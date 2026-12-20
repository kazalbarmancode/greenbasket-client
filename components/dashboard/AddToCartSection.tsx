"use client";

import { useState } from "react";
import {
  Minus,
  Plus,
  ShoppingCart,
  Loader2,
} from "lucide-react";

import { useRouter } from "next/navigation";
import type { Product } from "@/types/product";

interface Props {
  product: Product;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL;
const CART_URL = "/dashboard/customer/cart";

export default function AddToCartSection({ product }: Props) {
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);

  const router = useRouter();

  const hasDiscount =
    product.discountPrice !== null &&
    product.discountPrice !== undefined &&
    product.discountPrice < product.price;

  const unitPrice = hasDiscount
    ? product.discountPrice!
    : product.price;

  const totalPrice = unitPrice * quantity;

  const savings = hasDiscount
    ? (product.price - unitPrice) * quantity
    : 0;

  // Add product to cart
  const handleAddToCart = async () => {
    if (!API_URL) {
      setError(true);
      setMessage("API URL is not configured.");
      return;
    }

    setLoading(true);
    setMessage("");
    setError(false);

    try {
      const response = await fetch(`${API_URL}/api/cart/add`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          productId: product._id,
          quantity,
        }),
      });

      const result = await response.json();

      // Redirect to login if unauthorized
      if (response.status === 401) {
        const callbackURL = `/shop/${product.slug}`;

        router.push(
          `/signIn?callbackURL=${encodeURIComponent(callbackURL)}`
        );

        return;
      }

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to add product to cart."
        );
      }

      // Notify Navbar to update cart count
      window.dispatchEvent(new Event("cart-updated"));

      // Redirect to Cart Page after successful addition
      router.push(CART_URL);
      router.refresh();
    } catch (err) {
      setError(true);

      setMessage(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mt-8 space-y-5">

      {/* Quantity Selector */}
      <div>
        <p className="mb-3 text-sm font-semibold text-slate-700">
          Select Quantity
        </p>

        <div className="flex items-center gap-4">
          <div className="flex items-center overflow-hidden rounded-xl border border-slate-200">

            <button
              type="button"
              onClick={() => {
                setQuantity((prev) => Math.max(1, prev - 1));
                setMessage("");
              }}
              disabled={quantity <= 1 || loading}
              className="p-3 hover:bg-slate-100 disabled:opacity-40"
            >
              <Minus size={17} />
            </button>

            <span className="min-w-12 text-center font-bold">
              {quantity}
            </span>

            <button
              type="button"
              onClick={() => {
                setQuantity((prev) =>
                  Math.min(product.stock, prev + 1)
                );
                setMessage("");
              }}
              disabled={quantity >= product.stock || loading}
              className="p-3 hover:bg-slate-100 disabled:opacity-40"
            >
              <Plus size={17} />
            </button>

          </div>

          <span className="text-sm text-slate-500">
            {product.unit}
          </span>
        </div>
      </div>

      {/* Price Summary */}
      <div className="rounded-2xl border border-emerald-100 bg-emerald-50/60 p-5">

        <div className="flex justify-between text-sm text-slate-600">
          <span>Price per unit</span>
          <span>৳{unitPrice.toFixed(2)}</span>
        </div>

        <div className="mt-3 flex justify-between text-sm text-slate-600">
          <span>Quantity</span>
          <span>
            {quantity} × {product.unit}
          </span>
        </div>

        {hasDiscount && (
          <div className="mt-3 flex justify-between text-sm text-emerald-700">
            <span>You Save</span>
            <span>৳{savings.toFixed(2)}</span>
          </div>
        )}

        <div className="my-4 border-t border-emerald-200" />

        <div className="flex items-center justify-between">
          <span className="font-bold text-slate-800">
            Total Price
          </span>

          <span className="text-2xl font-extrabold text-emerald-600">
            ৳{totalPrice.toFixed(2)}
          </span>
        </div>
      </div>

      {/* Add to Cart Button */}
      <button
        type="button"
        onClick={handleAddToCart}
        disabled={
          !product.availability ||
          product.stock <= 0 ||
          loading
        }
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-4 font-semibold text-white transition-all hover:bg-emerald-700 hover:shadow-lg disabled:cursor-not-allowed disabled:bg-slate-300"
      >
        {loading ? (
          <>
            <Loader2 size={19} className="animate-spin" />
            Adding...
          </>
        ) : (
          <>
            <ShoppingCart size={19} />
            Add to Cart
          </>
        )}
      </button>

      {/* Error Message */}
      {message && (
        <p
          className={`text-center text-sm font-medium ${
            error ? "text-red-600" : "text-emerald-600"
          }`}
        >
          {message}
        </p>
      )}

    </div>
  );
}



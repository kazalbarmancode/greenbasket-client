
"use client";

import { useState } from "react";
import {
  Minus,
  Plus,
  ShoppingCart,
  Loader2,
  PackageX,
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

  const availableStock = Math.max(
    0,
    Number(product.stock) || 0
  );

  const isAvailable =
    product.isActive !== false &&
    product.availability === true &&
    availableStock > 0;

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

  const handleAddToCart = async () => {
    if (!isAvailable) {
      setError(true);
      setMessage("Sorry, this product is currently out of stock.");
      return;
    }

    if (quantity > availableStock) {
      setError(true);
      setMessage(`Only ${availableStock} items are available.`);
      return;
    }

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

      window.dispatchEvent(new Event("cart-updated"));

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
      {/* Stock Status */}
      {!isAvailable && (
        <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4">
          <PackageX className="h-6 w-6 shrink-0 text-red-500" />

          <div>
            <p className="font-semibold text-red-700">
              Out of Stock
            </p>
            <p className="text-sm text-red-600">
              This product is currently unavailable.
              Please check again later.
            </p>
          </div>
        </div>
      )}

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
              disabled={quantity <= 1 || loading || !isAvailable}
              className="p-3 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Decrease quantity"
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
                  Math.min(availableStock, prev + 1)
                );
                setMessage("");
              }}
              disabled={
                quantity >= availableStock ||
                loading ||
                !isAvailable
              }
              className="p-3 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Increase quantity"
            >
              <Plus size={17} />
            </button>
          </div>

          <span className="text-sm text-slate-500">
            {product.unit}
          </span>

          <span className="text-xs font-medium text-slate-500">
            {availableStock} available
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

      {/* Add to Cart */}
      <button
        type="button"
        onClick={handleAddToCart}
        disabled={!isAvailable || loading}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-4 font-semibold text-white transition-all hover:bg-emerald-700 hover:shadow-lg disabled:cursor-not-allowed disabled:bg-slate-300 disabled:shadow-none"
      >
        {loading ? (
          <>
            <Loader2 size={19} className="animate-spin" />
            Adding...
          </>
        ) : !isAvailable ? (
          <>
            <PackageX size={19} />
            Out of Stock
          </>
        ) : (
          <>
            <ShoppingCart size={19} />
            Add to Cart
          </>
        )}
      </button>

      {/* Message */}
      {message && (
        <p
          role="alert"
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

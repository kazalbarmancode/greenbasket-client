
"use client";

import { useState } from "react";
import {
  Minus,
  Plus,
  ShoppingCart,
} from "lucide-react";
import type { Product } from "@/types/product";

interface Props {
  product: Product;
}

export default function AddToCartSection({ product }: Props) {
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState("");

  const hasDiscount =
    product.discountPrice !== null &&
    product.discountPrice < product.price;

  const unitPrice = hasDiscount
    ? product.discountPrice!
    : product.price;

  const totalPrice = unitPrice * quantity;
  const savings = hasDiscount
    ? (product.price - unitPrice) * quantity
    : 0;

  const handleAddToCart = () => {
    const existingCart = JSON.parse(
      localStorage.getItem("greenbasket-cart") || "[]"
    );

    const existingProduct = existingCart.find(
      (item: { _id: string }) => item._id === product._id
    );

    const currentQuantity = existingProduct
      ? existingProduct.quantity
      : 0;

    if (currentQuantity + quantity > product.stock) {
      setMessage("Sorry! Not enough stock available.");
      return;
    }

    if (existingProduct) {
      existingProduct.quantity += quantity;
    } else {
      existingCart.push({
        ...product,
        quantity,
      });
    }

    localStorage.setItem(
      "greenbasket-cart",
      JSON.stringify(existingCart)
    );

    window.dispatchEvent(new Event("cart-updated"));

    setMessage("Product added to cart successfully!");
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
              disabled={quantity <= 1}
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
              disabled={quantity >= product.stock}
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

      {/* Add to Cart */}
      <button
        type="button"
        onClick={handleAddToCart}
        disabled={!product.availability || product.stock <= 0}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-4 font-semibold text-white transition-all hover:bg-emerald-700 hover:shadow-lg disabled:cursor-not-allowed disabled:bg-slate-300"
      >
        <ShoppingCart size={19} />
        Add to Cart
      </button>

      {message && (
        <p className="text-center text-sm font-medium text-emerald-600">
          {message}
        </p>
      )}
    </div>
  );
}

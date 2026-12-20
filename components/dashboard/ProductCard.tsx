
"use client";

import Image from "next/image";
import Link from "next/link";
import { Heart, Loader2 } from "lucide-react";

import type { Product } from "@/types/product";

interface ProductCardProps {
  product: Product;
  isWishlisted?: boolean;
  wishlistLoading?: boolean;
  onToggleWishlist?: (productId: string) => void;
}

export default function ProductCard({
  product,
  isWishlisted = false,
  wishlistLoading = false,
  onToggleWishlist,
}: ProductCardProps) {
  const hasDiscount =
    product.discountPrice !== null &&
    product.discountPrice < product.price;

  const discountPercentage = hasDiscount
    ? Math.round(
        ((product.price - product.discountPrice!) / product.price) * 100
      )
    : 0;

  return (
    <div className="group overflow-hidden rounded-2xl border border-slate-200 bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
      <div className="relative aspect-4/3 overflow-hidden bg-slate-100">
        <Link href={`/shop/${product.slug}`}>
          <Image
            src={product.image}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition-transform duration-500 group-hover:scale-110"
          />
        </Link>

        {/* Wishlist Button */}
        <button
          type="button"
          onClick={() => onToggleWishlist?.(String(product._id))}
          disabled={wishlistLoading || !onToggleWishlist}
          aria-label={
            isWishlisted ? "Remove from wishlist" : "Add to wishlist"
          }
          aria-pressed={isWishlisted}
          title={isWishlisted ? "Remove from Wishlist" : "Add to Wishlist"}
          className="absolute left-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-md transition hover:scale-110 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {wishlistLoading ? (
            <Loader2 className="h-5 w-5 animate-spin text-emerald-600" />
          ) : (
            <Heart
              className={`h-5 w-5 transition-colors ${
                isWishlisted
                  ? "fill-red-500 text-red-500"
                  : "text-slate-600 hover:text-red-500"
              }`}
            />
          )}
        </button>

        {hasDiscount && (
          <span className="absolute right-3 top-3 rounded-full bg-red-500 px-3 py-1 text-xs font-bold text-white">
            {discountPercentage}% OFF
          </span>
        )}

        <span
          className={`absolute bottom-3 right-3 rounded-full px-3 py-1 text-xs font-semibold ${
            product.availability
              ? "bg-emerald-100 text-emerald-700"
              : "bg-red-100 text-red-600"
          }`}
        >
          {product.availability ? "In Stock" : "Out of Stock"}
        </span>
      </div>

      <div className="p-4">
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-emerald-600">
            {product.categoryName || "Fresh Grocery"}
          </span>

          <span className="text-xs text-slate-400">
            {product.storeName || "GreenBasket Store"}
          </span>
        </div>

        <Link href={`/shop/${product.slug}`}>
          <h3 className="line-clamp-1 text-base font-bold text-slate-800 transition-colors hover:text-emerald-600">
            {product.name}
          </h3>
        </Link>

        <p className="mt-1 text-sm text-slate-500">{product.unit}</p>

        <div className="mt-3 flex items-center gap-2">
          <span className="text-lg font-bold text-slate-900">
            ৳{hasDiscount ? product.discountPrice : product.price}
          </span>

          {hasDiscount && (
            <span className="text-sm text-slate-400 line-through">
              ৳{product.price}
            </span>
          )}
        </div>

        <p className="mt-1 text-xs text-slate-500">
          {product.stock > 0
            ? `${product.stock} available`
            : "Currently unavailable"}
        </p>

        <Link
          href={`/shop/${product.slug}`}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white transition-all duration-300 hover:bg-emerald-700 hover:shadow-lg"
        >
          View Details
        </Link>
      </div>
    </div>
  );
}

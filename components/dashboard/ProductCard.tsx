
import Image from "next/image";
import Link from "next/link";
import { ShoppingCart} from "lucide-react";

import type { Product } from "@/types/product";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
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

        {hasDiscount && (
          <span className="absolute left-3 top-3 rounded-full bg-red-500 px-3 py-1 text-xs font-bold text-white">
            {discountPercentage}% OFF
          </span>
        )}

        <span
          className={`absolute right-3 top-3 rounded-full px-3 py-1 text-xs font-semibold ${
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

        <p className="mt-1 text-sm text-slate-500">
          {product.unit}
        </p>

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

        <button
          type="button"
          disabled={!product.availability}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          <ShoppingCart size={17} />
          Add to Cart
        </button>
      </div>
    </div>
  );
}

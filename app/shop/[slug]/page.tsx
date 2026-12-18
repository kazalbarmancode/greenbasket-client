
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  Package,
  Store,
  Tag,
} from "lucide-react";
import { notFound } from "next/navigation";

import AddToCartSection from "@/components/dashboard/AddToCartSection";
import { getProductBySlug } from "@/lib/product-server-api";
interface ProductDetailsPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export default async function ProductDetailsPage({
  params,
}: ProductDetailsPageProps) {
  const { slug } = await params;

  let product;

  try {
    product = await getProductBySlug(slug);
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "Product not found"
    ) {
      notFound();
    }

    throw error;
  }

  const hasDiscount =
    product.discountPrice !== null &&
    product.discountPrice < product.price;

  const finalPrice = hasDiscount
    ? product.discountPrice!
    : product.price;

  const discountPercentage = hasDiscount
    ? Math.round(
        ((product.price - finalPrice) / product.price) * 100
      )
    : 0;

  return (
    <main className="min-h-screen bg-slate-50 py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

        <Link
          href="/shop"
          className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition-colors hover:text-emerald-600"
        >
          <ArrowLeft size={18} />
          Back to Shop
        </Link>

        <div className="grid gap-10 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm md:grid-cols-2 md:p-8 lg:gap-14">

          {/* Product Image */}
          <div className="relative flex min-h-87.5 items-center justify-center overflow-hidden rounded-2xl bg-slate-100 sm:min-h-112.5">
            <Image
              src={product.image}
              alt={product.name}
              fill
              priority
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-contain p-6"
            />

            {hasDiscount && (
              <span className="absolute left-5 top-5 rounded-full bg-red-500 px-4 py-2 text-sm font-bold text-white">
                {discountPercentage}% OFF
              </span>
            )}
          </div>

          {/* Product Information */}
          <div className="flex flex-col justify-center py-3">

            <div className="mb-4 flex flex-wrap items-center gap-3">
              <span className="rounded-full bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-700">
                {product.categoryName || "Fresh Grocery"}
              </span>

              <span
                className={`rounded-full px-4 py-2 text-xs font-semibold ${
                  product.availability
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-red-50 text-red-600"
                }`}
              >
                {product.availability ? "In Stock" : "Out of Stock"}
              </span>
            </div>

            <h1 className="text-3xl font-extrabold leading-tight text-slate-900 sm:text-4xl">
              {product.name}
            </h1>

            <p className="mt-4 leading-7 text-slate-600">
              {product.description}
            </p>

            {/* Price */}
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <span className="text-3xl font-extrabold text-emerald-600">
                ৳{finalPrice}
              </span>

              {hasDiscount && (
                <>
                  <span className="text-xl text-slate-400 line-through">
                    ৳{product.price}
                  </span>

                  <span className="rounded-lg bg-red-50 px-3 py-1 text-sm font-bold text-red-600">
                    Save {discountPercentage}%
                  </span>
                </>
              )}
            </div>

            <div className="my-7 h-px bg-slate-200" />

            {/* Additional Information */}
            <div className="space-y-5">

              <div className="flex items-center gap-3">
                <Package className="text-emerald-600" size={20} />
                <div>
                  <p className="text-xs text-slate-400">Unit</p>
                  <p className="font-semibold text-slate-800">
                    {product.unit}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Store className="text-emerald-600" size={20} />
                <div>
                  <p className="text-xs text-slate-400">Store</p>
                  <p className="font-semibold text-slate-800">
                    {product.storeName || "GreenBasket Store"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Tag className="text-emerald-600" size={20} />
                <div>
                  <p className="text-xs text-slate-400">Stock Availability</p>
                  <p className="font-semibold text-slate-800">
                    {product.stock > 0
                      ? `${product.stock} available`
                      : "Currently unavailable"}
                  </p>
                </div>
              </div>

            </div>

            {/* Quantity and Add to Cart */}
            <AddToCartSection product={product} />

          </div>
        </div>
      </div>
    </main>
  );
}

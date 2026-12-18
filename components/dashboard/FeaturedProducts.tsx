
import Link from "next/link";
import { ArrowRight, Leaf } from "lucide-react";

import { getFeaturedProducts } from "@/lib/product-api";
import ProductCard from "./ProductCard";

export default async function FeaturedProducts() {
  const products = await getFeaturedProducts();
  console.log("Featured Products:", products);

  return (
    <section className="bg-slate-50 px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">

        {/* Section Heading */}
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-emerald-600">
              <Leaf size={18} />
              Fresh From Our Stores
            </div>

            <h2 className="text-3xl font-extrabold text-slate-900 sm:text-4xl">
              Featured Products
            </h2>

            <p className="mt-2 text-sm text-slate-500 sm:text-base">
              Discover fresh and quality groceries at the best prices.
            </p>
          </div>

          <Link
            href="/shop"
            className="inline-flex items-center gap-2 font-semibold text-emerald-600 transition-colors hover:text-emerald-700"
          >
            View All Products
            <ArrowRight size={18} />
          </Link>
        </div>

        {/* Products */}
        {products.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard
                key={product._id}
                product={product}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
            <Leaf className="mx-auto mb-3 text-emerald-500" size={36} />

            <h3 className="text-lg font-bold text-slate-800">
              No Featured Products Found
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Please check back later for fresh products.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

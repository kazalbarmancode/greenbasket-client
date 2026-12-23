
import Link from "next/link";
import { ArrowRight, BadgePercent, Tag } from "lucide-react";
import { getAllProducts } from "@/lib/product-api";
import type { Product } from "@/types/product";
import ProductCard from "@/components/dashboard/ProductCard";

export default async function SpecialOffers() {
  let products: Product[] = [];

  try {
 const response = await getAllProducts(
  {
    page: 1,
    limit: 100,
    sortBy: "newest",
  },
  {
    next: {
      revalidate: 300,
    },
  }
);

    products = response.data.filter(
      (product: Product) =>
        product.discountPrice != null &&
        product.discountPrice > 0 &&
        product.discountPrice < product.price
    );
  } catch (error) {
    console.error("Special Offers Error:", error);
  }

  const offers = products.slice(0, 4);

  return (
    <section className="relative overflow-hidden bg-linear-to-b from-green-50/70 to-white py-20 md:py-28">
      {/* Background Decorations */}
      <div className="pointer-events-none absolute -left-32 top-20 h-72 w-72 rounded-full bg-green-200/30 blur-3xl" />
      <div className="pointer-events-none absolute -right-32 bottom-10 h-72 w-72 rounded-full bg-lime-200/30 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-orange-50 px-4 py-2 text-sm font-semibold text-orange-600">
              Limited Time Deals
            </span>

            <h2 className="mt-5 text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl lg:text-5xl">
              Special{" "}
              <span className="text-green-600">Offers</span>
            </h2>

            <p className="mt-4 text-base leading-7 text-gray-600 sm:text-lg">
              Save more on your everyday essentials! Explore our exclusive
              grocery deals and enjoy fresh products at amazing prices.
            </p>
          </div>

          <Link
            href="/offers"
            className="inline-flex shrink-0 items-center gap-2 font-semibold text-green-700 transition-colors hover:text-green-800"
          >
            View All Offers
            <ArrowRight size={18} />
          </Link>
        </div>

        {/* Offer Highlight Banner */}
        <div className="relative mb-10 overflow-hidden rounded-3xl bg-linear-to-r from-green-700 via-green-600 to-lime-600 p-7 text-white sm:p-10">
          <div className="absolute -right-10 -top-16 h-52 w-52 rounded-full border-30 border-white/10" />
          <div className="absolute -bottom-20 right-32 h-52 w-52 rounded-full bg-white/10 blur-2xl" />

          <div className="relative flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div>
              <div className="mb-3 flex items-center gap-2 text-green-100">
                <BadgePercent size={20} />
                <span className="text-sm font-semibold uppercase tracking-wider">
                  GreenBasket Deals
                </span>
              </div>

              <h3 className="text-2xl font-bold sm:text-3xl">
                Fresh Deals, Better Savings!
              </h3>

              <p className="mt-2 max-w-xl text-sm leading-6 text-green-100 sm:text-base">
                Discover amazing discounts on selected groceries and make
                every shopping trip more affordable.
              </p>
            </div>

            <Link
              href="/offers"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-6 py-3 font-semibold text-green-700 transition-all hover:bg-green-50 hover:shadow-lg"
            >
              Explore Deals
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>

        {/* Products */}
        {offers.length > 0 ? (
          <>
            <div className="mb-6 flex items-center gap-2">
              <Tag size={20} className="text-green-600" />
              <h3 className="text-xl font-bold text-gray-900">
                Deals You Dont Want to Miss
              </h3>
              <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-bold text-green-700">
                {products.length} Offers
              </span>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {offers.map((product) => {
                const discount = Math.round(
                  ((product.price - product.discountPrice!) /
                    product.price) *
                    100
                );

                return (
                  <div key={product._id} className="relative">
                    <span className="absolute right-3 top-3 z-10 rounded-full bg-red-500 px-3 py-1.5 text-xs font-bold text-white shadow-md">
                      {discount}% OFF
                    </span>

                    <ProductCard product={product} />
                  </div>
                );
              })}
            </div>

            <div className="mt-10 text-center">
              <Link
                href="/offers"
                className="inline-flex items-center gap-2 rounded-xl bg-green-600 px-7 py-3.5 font-semibold text-white transition-all hover:bg-green-700 hover:shadow-lg"
              >
                View All Special Offers
                <ArrowRight size={18} />
              </Link>
            </div>
          </>
        ) : (
          <div className="rounded-2xl border border-dashed border-green-200 bg-white px-6 py-16 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-green-600">
              <Tag size={28} />
            </div>

            <h3 className="mt-5 text-xl font-bold text-gray-900">
              No Special Offers Right Now
            </h3>

            <p className="mt-2 text-sm text-gray-600">
              Check back soon for exciting discounts and exclusive deals.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

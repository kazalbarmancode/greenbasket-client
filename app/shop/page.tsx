
import Link from "next/link";
import { getAllProducts } from "@/lib/product-api";
import ShopProducts from "@/components/products/ShopProducts";

export const dynamic = "force-dynamic";

export default async function ShopPage() {
  const products = await getAllProducts();

  return (
    <main className="min-h-screen bg-slate-50">
      <section className="border-b bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-emerald-600">
            GreenBasket Marketplace
          </p>

          <h1 className="text-3xl font-bold text-slate-900 sm:text-4xl">
            Shop All Products
          </h1>

          <p className="mt-3 max-w-2xl text-slate-600">
            Discover fresh groceries and everyday essentials.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-6">
          <Link
            href="/"
            className="text-sm font-semibold text-emerald-600 hover:text-emerald-700"
          >
            ← Back to Home
          </Link>
        </div>

        <ShopProducts products={products} />
      </section>
    </main>
  );
}

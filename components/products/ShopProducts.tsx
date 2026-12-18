
"use client";

import { useMemo, useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import type { Product } from "@/types/product";
import ProductCard from "../dashboard/ProductCard";

interface ShopProductsProps {
  products: Product[];
}

export default function ShopProducts({ products }: ShopProductsProps) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState("newest");

  const categories = useMemo(() => {
    return [
      ...new Set(
        products
          .map((product) => product.categoryName)
          .filter((name): name is string => Boolean(name))
      ),
    ].sort();
  }, [products]);

  const filteredProducts = useMemo(() => {
    let result = [...products];

    // Search by product name, store, category, description, etc.
    const query = search.trim().toLowerCase();

    if (query) {
      result = result.filter((product) => {
        const searchableText = [
          product.name,
          product.slug,
          product.description,
          product.storeName,
          product.categoryName,
          product.unit,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();

        return searchableText.includes(query);
      });
    }

    // Category filter
    if (category !== "all") {
      result = result.filter(
        (product) => product.categoryName === category
      );
    }

    // Price filter
    if (minPrice !== "") {
      result = result.filter(
        (product) => product.price >= Number(minPrice)
      );
    }

    if (maxPrice !== "") {
      result = result.filter(
        (product) => product.price <= Number(maxPrice)
      );
    }

    // Availability filter
    if (inStockOnly) {
      result = result.filter(
        (product) => product.availability && product.stock > 0
      );
    }

    // Sorting
    switch (sortBy) {
      case "price-low":
        result.sort(
          (a, b) =>
            (a.discountPrice ?? a.price) -
            (b.discountPrice ?? b.price)
        );
        break;

      case "price-high":
        result.sort(
          (a, b) =>
            (b.discountPrice ?? b.price) -
            (a.discountPrice ?? a.price)
        );
        break;

      case "name":
        result.sort((a, b) => a.name.localeCompare(b.name));
        break;

      case "newest":
      default:
        result.sort(
          (a, b) =>
            new Date(b.createdAt ?? 0).getTime() -
            new Date(a.createdAt ?? 0).getTime()
        );
    }

    return result;
  }, [
    products,
    search,
    category,
    minPrice,
    maxPrice,
    inStockOnly,
    sortBy,
  ]);

  const clearFilters = () => {
    setSearch("");
    setCategory("all");
    setMinPrice("");
    setMaxPrice("");
    setInStockOnly(false);
    setSortBy("newest");
  };

  return (
    <div>
      {/* Search */}
      <div className="relative mb-6">
        <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />

        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search products, stores, categories..."
          className="w-full rounded-xl border border-slate-200 bg-white py-4 pl-12 pr-4 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
        />
      </div>

      {/* Filters */}
      <div className="mb-8 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-5 w-5 text-emerald-600" />
            <h3 className="font-semibold text-slate-900">
              Filter Products
            </h3>
          </div>

          <button
            onClick={clearFilters}
            className="flex items-center gap-1 text-sm font-medium text-red-500 hover:text-red-600"
          >
            <X size={16} />
            Clear Filters
          </button>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {/* Category */}
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-emerald-500"
            >
              <option value="all">All Categories</option>
              {categories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          {/* Minimum Price */}
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Minimum Price (৳)
            </label>
            <input
              type="number"
              min="0"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              placeholder="Min price"
              className="w-full rounded-lg border border-slate-200 px-3 py-3 text-sm outline-none focus:border-emerald-500"
            />
          </div>

          {/* Maximum Price */}
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Maximum Price (৳)
            </label>
            <input
              type="number"
              min="0"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              placeholder="Max price"
              className="w-full rounded-lg border border-slate-200 px-3 py-3 text-sm outline-none focus:border-emerald-500"
            />
          </div>

          {/* Sorting */}
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Sort By
            </label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-emerald-500"
            >
              <option value="newest">Newest First</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="name">Name: A to Z</option>
            </select>
          </div>
        </div>

        {/* Availability */}
        <label className="mt-5 flex cursor-pointer items-center gap-2 text-sm text-slate-700">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => setInStockOnly(e.target.checked)}
            className="h-4 w-4 accent-emerald-600"
          />
          Show only available products
        </label>
      </div>

      {/* Product Results */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl font-bold text-slate-900">
          All Products
        </h2>

        <p className="text-sm text-slate-500">
          Showing {filteredProducts.length} of {products.length} products
        </p>
      </div>

      {filteredProducts.length > 0 ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {filteredProducts.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed bg-white px-4 py-16 text-center">
          <Search className="mx-auto mb-3 h-10 w-10 text-slate-300" />

          <h3 className="text-lg font-semibold text-slate-800">
            No Products Found
          </h3>

          <p className="mt-2 text-sm text-slate-500">
            Try another search keyword or change your filters.
          </p>

          <button
            onClick={clearFilters}
            className="mt-5 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            Clear All Filters
          </button>
        </div>
      )}
    </div>
  );
}

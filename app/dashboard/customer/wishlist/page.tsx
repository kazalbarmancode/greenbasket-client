
"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Heart,
  ShoppingCart,
  Trash2,
  Loader2,
  AlertCircle,
  RefreshCw,
  ShoppingBag,
  ArrowRight,
  Package,
  CheckCircle2,
} from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface WishlistItem {
  productId: string;
  name: string;
  slug: string;
  image: string;
  unit: string;
  price: number;
  discountPrice: number;
  stock: number;
  availability: boolean;
}

interface WishlistData {
  items: WishlistItem[];
  totalItems: number;
}

export default function CustomerWishlistPage() {
  const [wishlist, setWishlist] = useState<WishlistData>({
    items: [],
    totalItems: 0,
  });

  const [loading, setLoading] = useState(true);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [addingId, setAddingId] = useState<string | null>(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

const fetchWishlist = useCallback(async () => {
  setError("");

  try {
    const response = await fetch(`${API_URL}/api/wishlist`, {
      method: "GET",
      credentials: "include",
      cache: "no-store",
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to load wishlist.");
    }

    setWishlist({
      items: data.data?.items || [],
      totalItems: data.data?.totalItems || 0,
    });
  } catch (err) {
    setError(
      err instanceof Error
        ? err.message
        : "Something went wrong."
    );
  } finally {
    setLoading(false);
  }
}, []);
useEffect(() => {
  const loadWishlist = async () => {
    await fetchWishlist();
  };

  void loadWishlist();
}, [fetchWishlist]);

  // Remove product
  const handleRemove = async (productId: string) => {
    setRemovingId(productId);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(
        `${API_URL}/api/wishlist/remove/${productId}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to remove product.");
      }

      setWishlist((previous) => {
        const items = previous.items.filter(
          (item) => item.productId !== productId
        );

        return {
          items,
          totalItems: items.length,
        };
      });

      setSuccess("Product removed from wishlist.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to remove product."
      );
    } finally {
      setRemovingId(null);
    }
  };

  // Add product to cart
  const handleAddToCart = async (productId: string) => {
    setAddingId(productId);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(`${API_URL}/api/cart/add`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          productId,
          quantity: 1,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to add product to cart.");
      }

      setSuccess("Product added to cart successfully!");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to add product to cart."
      );
    } finally {
      setAddingId(null);
    }
  };

  // Loading
  if (loading) {
    return (
      <div className="flex min-h-[55vh] items-center justify-center">
        <Loader2 className="h-9 w-9 animate-spin text-green-600" />
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 p-4 md:p-6">

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-2 text-green-600">
            <Heart size={20} className="fill-current" />
            <span className="text-sm font-semibold">
              Your Favorites
            </span>
          </div>

          <h1 className="text-2xl font-bold text-gray-900 md:text-3xl">
            My Wishlist
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Keep your favorite grocery products in one place.
          </p>
        </div>

        <Link
          href="/shop"
          className="flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-green-700"
        >
          <ShoppingBag size={17} />
          Continue Shopping
        </Link>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} />
          <span>{error}</span>

          <button
            onClick={() => void fetchWishlist()}
            className="ml-auto flex items-center gap-1 font-medium"
          >
            <RefreshCw size={15} />
            Retry
          </button>
        </div>
      )}

      {/* Success */}
      {success && (
        <div className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          <CheckCircle2 size={18} />
          {success}
        </div>
      )}

      {/* Wishlist Summary */}
      <div className="rounded-2xl border border-green-100 bg-green-50 p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-green-600 shadow-sm">
            <Heart size={23} className="fill-current" />
          </div>

          <div>
            <p className="text-sm text-gray-500">
              Saved Products
            </p>

            <p className="text-2xl font-bold text-gray-900">
              {wishlist.totalItems}
            </p>
          </div>
        </div>
      </div>

      {/* Empty Wishlist */}
      {wishlist.items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-50 text-green-600">
            <Heart size={38} />
          </div>

          <h2 className="mt-5 text-xl font-bold text-gray-900">
            Your wishlist is empty
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm text-gray-500">
            You havent saved any products yet. Explore our store
            and add your favorite products to your wishlist.
          </p>

          <Link
            href="/shop"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-green-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-green-700"
          >
            Explore Products
            <ArrowRight size={17} />
          </Link>
        </div>
      ) : (
        <>
          {/* Product List */}
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {wishlist.items.map((product) => {
              const discount =
                product.price > 0 &&
                product.discountPrice < product.price
                  ? Math.round(
                      ((product.price - product.discountPrice) /
                        product.price) *
                        100
                    )
                  : 0;

              return (
                <div
                  key={product.productId}
                  className="group overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                >
                  {/* Image */}
                  <div className="relative h-52 bg-gray-50">
                    {product.image ? (
                      <Image
                        src={product.image}
                        alt={product.name}
                        fill
                        unoptimized
                        className="object-contain p-5 transition duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-gray-300">
                        <Package size={55} />
                      </div>
                    )}

                    {discount > 0 && (
                      <span className="absolute top-3 left-3 rounded-full bg-red-500 px-3 py-1 text-xs font-bold text-white">
                        {discount}% OFF
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={() => void handleRemove(product.productId)}
                      disabled={removingId === product.productId}
                      aria-label={`Remove ${product.name} from wishlist`}
                      className="absolute top-3 right-3 flex h-10 w-10 items-center justify-center rounded-full bg-white text-red-500 shadow-md transition hover:bg-red-50 disabled:opacity-50"
                    >
                      {removingId === product.productId ? (
                        <Loader2 size={18} className="animate-spin" />
                      ) : (
                        <Trash2 size={18} />
                      )}
                    </button>
                  </div>

                  {/* Details */}
                  <div className="space-y-4 p-5">
                    <div>
                      <h3 className="line-clamp-1 font-semibold text-gray-900">
                        {product.name}
                      </h3>

                      <p className="mt-1 text-xs text-gray-400">
                        Unit: {product.unit || "N/A"}
                      </p>
                    </div>

                    {/* Price */}
                    <div className="flex items-center gap-2">
                      <span className="text-xl font-bold text-green-700">
                        ৳{product.discountPrice}
                      </span>

                      {discount > 0 && (
                        <span className="text-sm text-gray-400 line-through">
                          ৳{product.price}
                        </span>
                      )}
                    </div>

                    {/* Stock */}
                    <div>
                      {product.availability ? (
                        <span className="text-xs font-medium text-green-600">
                          In Stock ({product.stock} available)
                        </span>
                      ) : (
                        <span className="text-xs font-medium text-red-500">
                          Out of Stock
                        </span>
                      )}
                    </div>

                    {/* Add to Cart */}
                    <button
                      type="button"
                      onClick={() => void handleAddToCart(product.productId)}
                      disabled={
                        !product.availability ||
                        addingId === product.productId
                      }
                      className="flex w-full items-center justify-center gap-2 rounded-lg bg-green-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:bg-gray-300"
                    >
                      {addingId === product.productId ? (
                        <>
                          <Loader2 size={18} className="animate-spin" />
                          Adding...
                        </>
                      ) : (
                        <>
                          <ShoppingCart size={18} />
                          Add to Cart
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

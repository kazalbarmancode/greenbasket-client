"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Loader2, Save } from "lucide-react";
import toast from "react-hot-toast";

import {
  getManagerProducts,
  updateManagerProduct,
  type ManagerProductInput,
} from "@/lib/product-api";

import { getActiveCategories } from "@/lib/category-api";
import type { Category } from "@/lib/category-api";

import { useJwt } from "@/providers/JwtProvider";

const isUnauthorizedError = (error: unknown) => {
  const message =
    error instanceof Error ? error.message.toLowerCase() : "";

  return (
    message.includes("401") ||
    message.includes("unauthorized") ||
    message.includes("access token") ||
    message.includes("token expired") ||
    message.includes("invalid token")
  );
};

export default function EditManagerProductPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const productId = params.id;

  const {
    accessToken,
    isTokenLoading,
    refreshAccessToken,
  } = useJwt();

  const [categories, setCategories] = useState<Category[]>([]);
  const [form, setForm] = useState<ManagerProductInput | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // JWT request with automatic token refresh
  const runWithFreshToken = useCallback(
    async <T,>(
      request: (token: string) => Promise<T>
    ): Promise<T> => {
      if (!accessToken) {
        throw new Error("Authentication required. Please login again.");
      }

      try {
        return await request(accessToken);
      } catch (err) {
        if (!isUnauthorizedError(err)) {
          throw err;
        }

        const newToken = await refreshAccessToken();

        if (!newToken) {
          router.replace(
            `/sign-in?callbackURL=${encodeURIComponent(
              `/dashboard/store-manager/products/${productId}/edit`
            )}`
          );

          throw new Error("Session expired. Please login again.");
        }

        return request(newToken);
      }
    },
    [accessToken, refreshAccessToken, router, productId]
  );

  // Fetch product and categories
  useEffect(() => {
    if (isTokenLoading) return;

    if (!accessToken) {
      router.replace(
        `/sign-in?callbackURL=${encodeURIComponent(
          `/dashboard/store-manager/products/${productId}/edit`
        )}`
      );
      return;
    }

    let cancelled = false;

    const fetchProduct = async () => {
      try {
        const [products, categoryData] = await Promise.all([
          runWithFreshToken((token) => getManagerProducts(token)),
          getActiveCategories(),
        ]);

        if (cancelled) return;

        const product = products.find(
          (item) => item._id === productId
        );

        if (!product) {
          setError("Product not found in your store.");
          return;
        }

        const productCategoryId =
          product.categoryId ||
          categoryData.find(
            (item) => item.name === product.categoryName
          )?._id ||
          "";

        setCategories(categoryData);

        setForm({
          name: product.name,
          slug: product.slug,
          description: product.description,
          image: product.image,
          categoryId: productCategoryId,
          price: product.price,
          discountPrice: product.discountPrice ?? null,
          unit: product.unit,
          stock: product.stock,
        });
      } catch (err) {
        if (!cancelled) {
          const message =
            err instanceof Error
              ? err.message
              : "Failed to load product.";

          setError(message);
          toast.error(message);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void fetchProduct();

    return () => {
      cancelled = true;
    };
  }, [
    accessToken,
    isTokenLoading,
    productId,
    router,
    runWithFreshToken,
  ]);

  // Update form fields
  const updateField = <K extends keyof ManagerProductInput>(
    key: K,
    value: ManagerProductInput[K]
  ) => {
    setForm((previous) =>
      previous ? { ...previous, [key]: value } : previous
    );
  };

  // Update product
  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    if (!form || saving) return;

    setError("");

    if (!form.name.trim() || !form.slug.trim()) {
      toast.error("Product name and slug are required.");
      return;
    }

    if (!form.categoryId) {
      toast.error("Please select a category.");
      return;
    }

    if (!form.image.trim()) {
      toast.error("Product image URL is required.");
      return;
    }

    if (!Number.isFinite(form.price) || form.price <= 0) {
      toast.error("Regular price must be greater than zero.");
      return;
    }

    if (
      form.discountPrice !== null &&
      form.discountPrice !== undefined &&
      (!Number.isFinite(form.discountPrice) ||
        form.discountPrice < 0 ||
        form.discountPrice > form.price)
    ) {
      toast.error(
        "Discount price must be between zero and regular price."
      );
      return;
    }

    if (!Number.isInteger(form.stock) || form.stock < 0) {
      toast.error("Stock must be a non-negative whole number.");
      return;
    }

    if (!form.unit.trim()) {
      toast.error("Product unit is required.");
      return;
    }

    if (!form.description.trim()) {
      toast.error("Product description is required.");
      return;
    }

    try {
      setSaving(true);

      await runWithFreshToken((token) =>
        updateManagerProduct(
          productId,
          {
            ...form,
            name: form.name.trim(),
            slug: form.slug.trim(),
            description: form.description.trim(),
            image: form.image.trim(),
            unit: form.unit.trim(),
            discountPrice:
              form.discountPrice === null ||
              form.discountPrice === undefined ||
              Number.isNaN(form.discountPrice)
                ? null
                : form.discountPrice,
          },
          token
        )
      );

      toast.success("Product updated successfully!");

      router.push("/dashboard/store-manager/products");
      router.refresh();
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Failed to update product.";

      setError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  if (isTokenLoading || loading) {
    return (
      <div className="flex min-h-100 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!form) {
    return (
      <div className="mx-auto max-w-3xl p-6">
        <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
          {error || "Product could not be found."}
        </div>

        <Link
          href="/dashboard/store-manager/products"
          className="mt-4 inline-flex items-center gap-2 text-sm font-medium hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Products
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-4 md:p-6">
      {/* Header */}
      <div>
        <Link
          href="/dashboard/store-manager/products"
          className="mb-4 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Products
        </Link>

        <h1 className="text-2xl font-bold">Edit Product</h1>

        <p className="mt-1 text-sm text-muted-foreground">
          Update your store product information and inventory.
        </p>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-xl border bg-card p-5 md:p-7"
      >
        <div className="grid gap-5 md:grid-cols-2">
          {/* Product Name */}
          <div className="space-y-2">
            <label className="text-sm font-medium">
              Product Name *
            </label>

            <input
              required
              value={form.name}
              onChange={(e) =>
                updateField("name", e.target.value)
              }
              className="h-11 w-full rounded-lg border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          {/* Slug */}
          <div className="space-y-2">
            <label className="text-sm font-medium">
              Product Slug *
            </label>

            <input
              required
              value={form.slug}
              onChange={(e) =>
                updateField("slug", e.target.value)
              }
              className="h-11 w-full rounded-lg border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          {/* Category */}
          <div className="space-y-2">
            <label className="text-sm font-medium">
              Category *
            </label>

            <select
              required
              value={form.categoryId}
              onChange={(e) =>
                updateField("categoryId", e.target.value)
              }
              className="h-11 w-full rounded-lg border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="">Select category</option>

              {categories.map((item) => (
                <option key={item._id} value={item._id}>
                  {item.name}
                </option>
              ))}

              {form.categoryId &&
                !categories.some(
                  (item) => item._id === form.categoryId
                ) && (
                  <option value={form.categoryId}>
                    Current category (inactive)
                  </option>
                )}
            </select>
          </div>

          {/* Image URL */}
          <div className="space-y-2">
            <label className="text-sm font-medium">
              Product Image URL *
            </label>

            <input
              required
              type="url"
              value={form.image}
              onChange={(e) =>
                updateField("image", e.target.value)
              }
              className="h-11 w-full rounded-lg border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          {/* Regular Price */}
          <div className="space-y-2">
            <label className="text-sm font-medium">
              Regular Price (৳) *
            </label>

            <input
              required
              type="number"
              min="0.01"
              step="0.01"
              value={form.price}
              onChange={(e) =>
                updateField("price", Number(e.target.value))
              }
              className="h-11 w-full rounded-lg border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          {/* Discount Price */}
          <div className="space-y-2">
            <label className="text-sm font-medium">
              Discount Price (৳)
            </label>

            <input
              type="number"
              min="0"
              step="0.01"
              value={form.discountPrice ?? ""}
              onChange={(e) =>
                updateField(
                  "discountPrice",
                  e.target.value === ""
                    ? null
                    : Number(e.target.value)
                )
              }
              placeholder="Optional"
              className="h-11 w-full rounded-lg border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          {/* Unit */}
          <div className="space-y-2">
            <label className="text-sm font-medium">
              Unit *
            </label>

            <input
              required
              value={form.unit}
              onChange={(e) =>
                updateField("unit", e.target.value)
              }
              className="h-11 w-full rounded-lg border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          {/* Stock */}
          <div className="space-y-2">
            <label className="text-sm font-medium">
              Available Stock *
            </label>

            <input
              required
              type="number"
              min="0"
              step="1"
              value={form.stock}
              onChange={(e) =>
                updateField("stock", Number(e.target.value))
              }
              className="h-11 w-full rounded-lg border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
        </div>

        {/* Description */}
        <div className="space-y-2">
          <label className="text-sm font-medium">
            Description *
          </label>

          <textarea
            required
            rows={5}
            value={form.description}
            onChange={(e) =>
              updateField("description", e.target.value)
            }
            className="w-full rounded-lg border bg-background p-3 text-sm outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        {/* Image Preview */}
        {form.image && (
          <div className="space-y-2">
            <p className="text-sm font-medium">Image Preview</p>

            <Image
              width={144}
              height={144}
              src={form.image}
              alt="Product preview"
              unoptimized
              className="h-36 w-36 rounded-lg border object-cover"
            />
          </div>
        )}

        {/* Buttons */}
        <div className="flex flex-col-reverse justify-end gap-3 border-t pt-5 sm:flex-row">
          <Link
            href="/dashboard/store-manager/products"
            className="rounded-lg border px-5 py-2.5 text-center text-sm font-medium hover:bg-muted"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:opacity-60"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}

            {saving ? "Updating..." : "Update Product"}
          </button>
        </div>
      </form>
    </div>
  );
}
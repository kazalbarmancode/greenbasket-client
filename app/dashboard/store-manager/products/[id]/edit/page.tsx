
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Loader2, Save } from "lucide-react";
import {
  getManagerProducts,
  updateManagerProduct,
  type ManagerProductInput,
} from "@/lib/product-api";
import { getActiveCategories } from "@/lib/category-api";
import type { Category } from "@/lib/category-api";
import Image from "next/image";

export default function EditManagerProductPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const productId = params.id;

  const [categories, setCategories] = useState<Category[]>([]);
  const [form, setForm] = useState<ManagerProductInput | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

useEffect(() => {
  let cancelled = false;

  const fetchProduct = async () => {
    try {
      setLoading(true);
      setError("");

      const [products, categoryData] = await Promise.all([
        getManagerProducts(),
        getActiveCategories(),
      ]);

      if (cancelled) return;

      const product = products.find((item) => item._id === productId);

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
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load product."
        );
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
}, [productId]);

  const updateField = <K extends keyof ManagerProductInput>(
    key: K,
    value: ManagerProductInput[K]
  ) => {
    setForm((previous) =>
      previous ? { ...previous, [key]: value } : previous
    );
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!form) return;

    setError("");

    if (!form.name.trim() || !form.slug.trim()) {
      setError("Product name and slug are required.");
      return;
    }

    if (!form.categoryId) {
      setError("Please select a category.");
      return;
    }

    if (!form.image.trim()) {
      setError("Product image URL is required.");
      return;
    }

    if (!Number.isFinite(form.price) || form.price <= 0) {
      setError("Regular price must be greater than zero.");
      return;
    }

    if (
      form.discountPrice !== null &&
      form.discountPrice !== undefined &&
      (form.discountPrice < 0 || form.discountPrice > form.price)
    ) {
      setError("Discount price cannot exceed regular price.");
      return;
    }

    if (!Number.isInteger(form.stock) || form.stock < 0) {
      setError("Stock must be a non-negative whole number.");
      return;
    }

    try {
      setSaving(true);

      await updateManagerProduct(productId, {
        ...form,
        name: form.name.trim(),
        slug: form.slug.trim(),
        description: form.description.trim(),
        image: form.image.trim(),
        discountPrice:
          form.discountPrice === null ||
          form.discountPrice === undefined ||
          Number.isNaN(form.discountPrice)
            ? null
            : form.discountPrice,
      });

      router.push("/dashboard/store-manager/products");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update product."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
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
          <div className="space-y-2">
            <label className="text-sm font-medium">Product Name *</label>
            <input
              required
              value={form.name}
              onChange={(e) => updateField("name", e.target.value)}
              className="h-11 w-full rounded-lg border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Product Slug *</label>
            <input
              required
              value={form.slug}
              onChange={(e) => updateField("slug", e.target.value)}
              className="h-11 w-full rounded-lg border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Category *</label>
            <select
              required
              value={form.categoryId}
              onChange={(e) => updateField("categoryId", e.target.value)}
              className="h-11 w-full rounded-lg border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="">Select category</option>
              {categories.map((item) => (
                <option key={item._id} value={item._id}>
                  {item.name}
                </option>
              ))}
              {form.categoryId &&
                !categories.some((item) => item._id === form.categoryId) && (
                  <option value={form.categoryId}>
                    Current category (inactive)
                  </option>
                )}
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Product Image URL *</label>
            <input
              required
              type="url"
              value={form.image}
              onChange={(e) => updateField("image", e.target.value)}
              className="h-11 w-full rounded-lg border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Regular Price (৳) *</label>
            <input
              required
              type="number"
              min="0.01"
              step="0.01"
              value={form.price}
              onChange={(e) => updateField("price", Number(e.target.value))}
              className="h-11 w-full rounded-lg border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Discount Price (৳)</label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={form.discountPrice ?? ""}
              onChange={(e) =>
                updateField(
                  "discountPrice",
                  e.target.value === "" ? null : Number(e.target.value)
                )
              }
              placeholder="Optional"
              className="h-11 w-full rounded-lg border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Unit *</label>
            <input
              required
              value={form.unit}
              onChange={(e) => updateField("unit", e.target.value)}
              className="h-11 w-full rounded-lg border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Available Stock *</label>
            <input
              required
              type="number"
              min="0"
              step="1"
              value={form.stock}
              onChange={(e) => updateField("stock", Number(e.target.value))}
              className="h-11 w-full rounded-lg border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Description *</label>
          <textarea
            required
            rows={5}
            value={form.description}
            onChange={(e) => updateField("description", e.target.value)}
            className="w-full rounded-lg border bg-background p-3 text-sm outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        {form.image && (
          <div className="space-y-2">
            <p className="text-sm font-medium">Image Preview</p>
            <Image
                width={144}
                height={144}

              src={form.image}
              alt="Product preview"
              className="h-36 w-36 rounded-lg border object-cover"
            />
          </div>
        )}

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

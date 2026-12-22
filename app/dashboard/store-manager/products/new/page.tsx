"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

import {
  ArrowLeft,
  Loader2,
  Save,
  Camera,
  X,
  ImagePlus,
} from "lucide-react";

import {
  createManagerProduct,
  type ManagerProductInput,
} from "@/lib/product-api";

import { getActiveCategories } from "@/lib/category-api";
import type { Category } from "@/lib/category-api";

import { useJwt } from "@/providers/JwtProvider";

const IMGBB_API_KEY = process.env.NEXT_PUBLIC_IMGBB_API_KEY;

const initialForm: ManagerProductInput = {
  name: "",
  slug: "",
  description: "",
  image: "",
  categoryId: "",
  price: 0,
  discountPrice: null,
  unit: "pcs",
  stock: 0,
};

function makeSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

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

export default function NewManagerProductPage() {
  const router = useRouter();

  const {
    accessToken,
    isTokenLoading,
    refreshAccessToken,
  } = useJwt();

  const [form, setForm] = useState<ManagerProductInput>(initialForm);
  const [categories, setCategories] = useState<Category[]>([]);

  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [previewImage, setPreviewImage] = useState("");

  const [loadingCategories, setLoadingCategories] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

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
              "/dashboard/store-manager/products/new"
            )}`
          );

          throw new Error("Session expired. Please login again.");
        }

        return request(newToken);
      }
    },
    [accessToken, refreshAccessToken, router]
  );

  // Load categories
  useEffect(() => {
    if (isTokenLoading) return;

    if (!accessToken) {
      router.replace(
        `/sign-in?callbackURL=${encodeURIComponent(
          "/dashboard/store-manager/products/new"
        )}`
      );
      return;
    }

    let cancelled = false;

    const loadCategories = async () => {
      try {
        const data = await getActiveCategories();

        if (!cancelled) {
          setCategories(data);
        }
      } catch (err) {
        if (!cancelled) {
          const message =
            err instanceof Error
              ? err.message
              : "Failed to load categories.";

          setError(message);
          toast.error(message);
        }
      } finally {
        if (!cancelled) {
          setLoadingCategories(false);
        }
      }
    };

    void loadCategories();

    return () => {
      cancelled = true;
    };
  }, [accessToken, isTokenLoading, router]);

  // Cleanup preview URL
  useEffect(() => {
    return () => {
      if (previewImage.startsWith("blob:")) {
        URL.revokeObjectURL(previewImage);
      }
    };
  }, [previewImage]);

  const updateField = <K extends keyof ManagerProductInput>(
    key: K,
    value: ManagerProductInput[K]
  ) => {
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));
  };

  // Product name and automatic slug
  const handleNameChange = (value: string) => {
    setForm((previous) => ({
      ...previous,
      name: value,
      slug: makeSlug(value),
    }));
  };

  // Select product image
  const handleImageChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size must be less than 5MB.");
      event.target.value = "";
      return;
    }

    setSelectedImage(file);
    setPreviewImage(URL.createObjectURL(file));
    setError("");
  };

  // Remove selected image
  const handleRemoveImage = () => {
    setSelectedImage(null);
    setPreviewImage("");
  };

  // Upload image to ImgBB
  const uploadImageToImgBB = async (
    file: File
  ): Promise<string> => {
    if (!IMGBB_API_KEY) {
      throw new Error("ImgBB API key is missing.");
    }

    const formData = new FormData();
    formData.append("image", file);

    const response = await fetch(
      `https://api.imgbb.com/1/upload?key=${IMGBB_API_KEY}`,
      {
        method: "POST",
        body: formData,
      }
    );

    const data = await response.json();

    if (!response.ok || !data.success || !data.data?.url) {
      throw new Error(
        data.error?.message || "Image upload failed."
      );
    }

    return data.data.url;
  };

  // Create product
  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (saving) return;

    setError("");

    if (!accessToken) {
      router.replace(
        `/sign-in?callbackURL=${encodeURIComponent(
          "/dashboard/store-manager/products/new"
        )}`
      );
      return;
    }

    if (!form.name.trim()) {
      toast.error("Product name is required.");
      return;
    }

    if (!form.slug.trim()) {
      toast.error("Product slug is required.");
      return;
    }

    if (!form.categoryId) {
      toast.error("Please select a category.");
      return;
    }

    if (!selectedImage) {
      toast.error("Please select a product image.");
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
      toast.error("Stock must be a valid non-negative whole number.");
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
      setUploading(true);

      // Upload image
      const imageUrl = await uploadImageToImgBB(selectedImage);

      setUploading(false);

      // Save product using JWT
      await runWithFreshToken((token) =>
        createManagerProduct(
          {
            ...form,
            name: form.name.trim(),
            slug: form.slug.trim(),
            description: form.description.trim(),
            unit: form.unit.trim(),
            image: imageUrl,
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

      toast.success("Product created successfully!");

      router.push("/dashboard/store-manager/products");
      router.refresh();
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Failed to create product.";

      setError(message);
      toast.error(message);
    } finally {
      setSaving(false);
      setUploading(false);
    }
  };

  if (isTokenLoading) {
    return (
      <div className="flex min-h-100 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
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

        <h1 className="text-2xl font-bold">
          Add New Product
        </h1>

        <p className="mt-1 text-sm text-muted-foreground">
          Add a product to your assigned store.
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
              onChange={(e) => handleNameChange(e.target.value)}
              placeholder="Example: Fresh Apple"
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
              placeholder="fresh-apple"
              className="h-11 w-full rounded-lg border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary"
            />

            <p className="text-xs text-muted-foreground">
              Generated automatically. You can edit it.
            </p>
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
              disabled={loadingCategories}
              className="h-11 w-full rounded-lg border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="">
                {loadingCategories
                  ? "Loading categories..."
                  : "Select category"}
              </option>

              {categories.map((item) => (
                <option key={item._id} value={item._id}>
                  {item.name}
                </option>
              ))}
            </select>

            {!loadingCategories && categories.length === 0 && (
              <p className="text-xs text-amber-600">
                No active categories available. Contact Admin.
              </p>
            )}
          </div>

          {/* Product Image */}
          <div className="space-y-2">
            <label className="text-sm font-medium">
              Product Image *
            </label>

            <div className="rounded-xl border-2 border-dashed border-gray-300 p-4 transition hover:border-primary">
              {previewImage ? (
                <div className="flex flex-col items-center gap-3">
                  <div className="relative h-40 w-full max-w-55 overflow-hidden rounded-lg border">
                    <Image
                      src={previewImage}
                      alt="Product preview"
                      fill
                      unoptimized
                      className="object-cover"
                    />
                  </div>

                  <p className="max-w-full truncate text-xs text-muted-foreground">
                    {selectedImage?.name}
                  </p>

                  <div className="flex gap-2">
                    <label className="flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium hover:bg-muted">
                      <Camera className="h-4 w-4" />
                      Change Image

                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={handleImageChange}
                        className="hidden"
                      />
                    </label>

                    <button
                      type="button"
                      onClick={handleRemoveImage}
                      className="flex items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50"
                    >
                      <X className="h-4 w-4" />
                      Remove
                    </button>
                  </div>
                </div>
              ) : (
                <label className="flex cursor-pointer flex-col items-center justify-center py-6 text-center">
                  <ImagePlus className="mb-3 h-10 w-10 text-muted-foreground" />

                  <span className="text-sm font-semibold">
                    Upload Product Image
                  </span>

                  <span className="mt-1 text-xs text-muted-foreground">
                    Click to select image from your computer
                  </span>

                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                </label>
              )}
            </div>

            <p className="text-xs text-muted-foreground">
              JPG, PNG or WEBP. Maximum 5MB. Uploaded to ImgBB.
            </p>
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
              value={form.price || ""}
              onChange={(e) =>
                updateField("price", Number(e.target.value))
              }
              placeholder="100"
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
              placeholder="kg, pcs, liter, pack"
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
            placeholder="Write a detailed product description..."
            className="w-full rounded-lg border bg-background p-3 text-sm outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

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
            disabled={
              saving ||
              loadingCategories ||
              categories.length === 0
            }
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}

            {uploading
              ? "Uploading Image..."
              : saving
                ? "Creating..."
                : "Create Product"}
          </button>
        </div>
      </form>
    </div>
  );
}
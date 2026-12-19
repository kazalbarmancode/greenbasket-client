
"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  PackagePlus,
  Loader2,
  Image as ImageIcon,
} from "lucide-react";
import Image from "next/image";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

interface ProductForm {
  name: string;
  slug: string;
  description: string;
  image: string;
  categoryId: string;
  storeId: string;
  price: string;
  discountPrice: string;
  unit: string;
  stock: string;
  isActive: boolean;
  isFeatured: boolean;
}

const initialForm: ProductForm = {
  name: "",
  slug: "",
  description: "",
  image: "",
  categoryId: "",
  storeId: "",
  price: "",
  discountPrice: "",
  unit: "kg",
  stock: "",
  isActive: true,
  isFeatured: false,
};

function createSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export default function NewProductPage() {
  const router = useRouter();

  const [form, setForm] = useState<ProductForm>(initialForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (
    field: keyof ProductForm,
    value: string | boolean
  ) => {
    setForm((previous) => {
      const updated = { ...previous, [field]: value };

      if (field === "name" && typeof value === "string") {
        updated.slug = createSlug(value);
      }

      return updated;
    });
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    const price = Number(form.price);
    const discountPrice =
      form.discountPrice.trim() === ""
        ? null
        : Number(form.discountPrice);

    const stock = Number(form.stock);

    if (!API_URL) {
      setError("API URL is not configured.");
      return;
    }

    if (
      !form.name.trim() ||
      !form.slug.trim() ||
      !form.description.trim() ||
      !form.image.trim() ||
      !form.unit.trim()
    ) {
      setError("Please fill in all required fields.");
      return;
    }

    if (!Number.isFinite(price) || price <= 0) {
      setError("Please enter a valid product price.");
      return;
    }

    if (
      discountPrice !== null &&
      (!Number.isFinite(discountPrice) ||
        discountPrice < 0 ||
        discountPrice >= price)
    ) {
      setError("Discount price must be less than regular price.");
      return;
    }

    if (!Number.isInteger(stock) || stock < 0) {
      setError("Stock must be a valid non-negative whole number.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(`${API_URL}/api/products`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          name: form.name.trim(),
          slug: form.slug.trim(),
          description: form.description.trim(),
          image: form.image.trim(),
          categoryId: form.categoryId.trim(),
          storeId: form.storeId.trim(),
          price,
          discountPrice,
          unit: form.unit.trim(),
          stock,
          isActive: form.isActive,
          isFeatured: form.isFeatured,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to create product.");
      }

      setSuccess("Product created successfully!");

      setTimeout(() => {
        router.push("/dashboard/admin/products");
        router.refresh();
      }, 1000);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100";

  const labelClass =
    "mb-2 block text-sm font-medium text-gray-700";

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-5xl">
        {/* Header */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              href="/dashboard/admin/products"
              className="mb-3 inline-flex items-center gap-2 text-sm text-gray-500 transition hover:text-green-600"
            >
              <ArrowLeft size={16} />
              Back to Products
            </Link>

            <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
              Add New Product
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Add a new grocery product to your marketplace.
            </p>
          </div>

          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-green-100 text-green-700">
            <PackagePlus size={25} />
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit}>
          <div className="space-y-6">
            {/* Basic Information */}
            <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7">
              <h2 className="mb-6 text-lg font-semibold text-gray-900">
                Basic Information
              </h2>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>
                    Product Name *
                  </label>
                  <input
                    className={inputClass}
                    placeholder="e.g. Fresh Red Apple"
                    value={form.name}
                    onChange={(e) =>
                      handleChange("name", e.target.value)
                    }
                    required
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Product Slug *
                  </label>
                  <input
                    className={inputClass}
                    placeholder="fresh-red-apple"
                    value={form.slug}
                    onChange={(e) =>
                      handleChange("slug", e.target.value)
                    }
                    required
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className={labelClass}>
                    Description *
                  </label>
                  <textarea
                    className={inputClass}
                    rows={5}
                    placeholder="Write product details..."
                    value={form.description}
                    onChange={(e) =>
                      handleChange("description", e.target.value)
                    }
                    required
                  />
                </div>
              </div>
            </section>

            {/* Product Image */}
            <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7">
              <h2 className="mb-6 text-lg font-semibold text-gray-900">
                Product Image
              </h2>

              <label className={labelClass}>
                Image URL *
              </label>

              <input
                className={inputClass}
                type="url"
                placeholder="https://example.com/product-image.jpg"
                value={form.image}
                onChange={(e) =>
                  handleChange("image", e.target.value)
                }
                required
              />

              <div className="mt-4 flex min-h-40 items-center justify-center overflow-hidden rounded-xl border border-dashed border-gray-300 bg-gray-50">
                {form.image ? (
                  <Image
                    width={300}
                    height={300}
                    src={form.image}
                    alt="Product preview"
                    className="max-h-56 w-full object-contain"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />
                ) : (
                  <div className="text-center text-gray-400">
                    <ImageIcon className="mx-auto mb-2" size={32} />
                    <p className="text-sm">Image preview</p>
                  </div>
                )}
              </div>
            </section>

            

            {/* Pricing and Inventory */}
            <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7">
              <h2 className="mb-6 text-lg font-semibold text-gray-900">
                Pricing & Inventory
              </h2>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>
                    Regular Price *
                  </label>
                  <input
                    className={inputClass}
                    type="number"
                    min="0.01"
                    step="0.01"
                    placeholder="100"
                    value={form.price}
                    onChange={(e) =>
                      handleChange("price", e.target.value)
                    }
                    required
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Discount Price
                  </label>
                  <input
                    className={inputClass}
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="Optional"
                    value={form.discountPrice}
                    onChange={(e) =>
                      handleChange("discountPrice", e.target.value)
                    }
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Unit *
                  </label>
                  <select
                    className={inputClass}
                    value={form.unit}
                    onChange={(e) =>
                      handleChange("unit", e.target.value)
                    }
                  >
                    <option value="kg">Kilogram (kg)</option>
                    <option value="gram">Gram (g)</option>
                    <option value="piece">Piece</option>
                    <option value="liter">Liter</option>
                    <option value="ml">Milliliter (ml)</option>
                    <option value="pack">Pack</option>
                    <option value="dozen">Dozen</option>
                  </select>
                </div>

                <div>
                  <label className={labelClass}>
                    Stock Quantity *
                  </label>
                  <input
                    className={inputClass}
                    type="number"
                    min="0"
                    step="1"
                    placeholder="50"
                    value={form.stock}
                    onChange={(e) =>
                      handleChange("stock", e.target.value)
                    }
                    required
                  />
                </div>
              </div>
            </section>

            {/* Product Settings */}
            <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7">
              <h2 className="mb-6 text-lg font-semibold text-gray-900">
                Product Settings
              </h2>

              <div className="space-y-4">
                <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-gray-200 p-4">
                  <div>
                    <p className="font-medium text-gray-800">
                      Active Product
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      Make this product visible in the marketplace.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    className="h-5 w-5 accent-green-600"
                    checked={form.isActive}
                    onChange={(e) =>
                      handleChange("isActive", e.target.checked)
                    }
                  />
                </label>

                <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-gray-200 p-4">
                  <div>
                    <p className="font-medium text-gray-800">
                      Featured Product
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      Show this product in the featured section.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    className="h-5 w-5 accent-green-600"
                    checked={form.isFeatured}
                    onChange={(e) =>
                      handleChange("isFeatured", e.target.checked)
                    }
                  />
                </label>
              </div>
            </section>

            {/* Messages */}
            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                {error}
              </div>
            )}

            {success && (
              <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
                {success}
              </div>
            )}

            {/* Actions */}
            <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
              <Link
                href="/dashboard/admin/products"
                className="rounded-xl border border-gray-200 px-6 py-3 text-center text-sm font-medium text-gray-700 transition hover:bg-gray-100"
              >
                Cancel
              </Link>

              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-600 px-7 py-3 text-sm font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 className="animate-spin" size={18} />
                    Creating...
                  </>
                ) : (
                  <>
                    <PackagePlus size={18} />
                    Create Product
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

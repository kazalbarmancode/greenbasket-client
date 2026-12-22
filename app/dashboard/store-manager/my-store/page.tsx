
"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

import {
  Store as StoreIcon,
  MapPin,
  Phone,
  Mail,
  CalendarDays,
  AlertCircle,
  RefreshCw,
  Package,
  Globe,
  Loader2,
  Pencil,
  Save,
  X,
} from "lucide-react";

import {
  getMyStore,
  updateMyStore,
} from "@/lib/store-api";

import type { Store, StoreInput } from "@/lib/store-api";
import { useJwt } from "@/providers/JwtProvider";

interface StoreForm {
  name: string;
  description: string;
  logo: string;
  banner: string;
  phone: string;
  email: string;
  address: {
    street: string;
    city: string;
    postalCode: string;
    country: string;
  };
}

const initialForm: StoreForm = {
  name: "",
  description: "",
  logo: "",
  banner: "",
  phone: "",
  email: "",
  address: {
    street: "",
    city: "",
    postalCode: "",
    country: "",
  },
};

const inputClass =
  "w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20";

const labelClass =
  "mb-1.5 block text-sm font-medium";

export default function MyStorePage() {
  const router = useRouter();

  const {
    accessToken,
    isTokenLoading,
    refreshAccessToken,
  } = useJwt();

  const [store, setStore] = useState<Store | null>(null);
  const [form, setForm] = useState<StoreForm>(initialForm);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState("");

  // Execute API request and retry once if JWT expires.
  const runWithFreshToken = useCallback(
    async <T,>(
      request: (token: string) => Promise<T>
    ): Promise<T> => {
      let token = accessToken;

      if (!token) {
        token = await refreshAccessToken();
      }

      if (!token) {
        router.replace(
          "/sign-in?callbackURL=/dashboard/store-manager/my-store"
        );

        throw new Error("Please login to continue.");
      }

      try {
        return await request(token);
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "";

        const isUnauthorized =
          /401|unauthorized|access token|token expired|invalid token/i.test(
            message
          );

        if (!isUnauthorized) {
          throw err;
        }

        const newToken = await refreshAccessToken();

        if (!newToken) {
          router.replace(
            "/sign-in?callbackURL=/dashboard/store-manager/my-store"
          );

          throw new Error(
            "Your session has expired. Please login again."
          );
        }

        return await request(newToken);
      }
    },
    [accessToken, refreshAccessToken, router]
  );

  // Convert Store data to editable form.
  const createFormData = (data: Store): StoreForm => ({
    name: data.name || "",
    description: data.description || "",
    logo: data.logo || "",
    banner: data.banner || "",
    phone: data.phone || "",
    email: data.email || "",
    address: {
      street: data.address?.street || "",
      city: data.address?.city || "",
      postalCode: data.address?.postalCode || "",
      country: data.address?.country || "",
    },
  });

  // Load store information.
  const loadStore = useCallback(async () => {
    try {
      const data = await runWithFreshToken((token) =>
        getMyStore(token)
      );

      setStore(data);
      setForm(createFormData(data));
      setError("");
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Failed to load your store.";

      setStore(null);
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, [runWithFreshToken]);

  useEffect(() => {
    if (isTokenLoading) return;

    if (!accessToken) {
      router.replace(
        "/sign-in?callbackURL=/dashboard/store-manager/my-store"
      );
      return;
    }

    let cancelled = false;

    Promise.resolve().then(() => {
      if (!cancelled) {
        void loadStore();
      }
    });

    return () => {
      cancelled = true;
    };
  }, [accessToken, isTokenLoading, loadStore, router]);

  // Manual refresh.
  const handleRefresh = async () => {
    setLoading(true);
    setError("");

    try {
      const data = await runWithFreshToken((token) =>
        getMyStore(token)
      );

      setStore(data);
      setForm(createFormData(data));
      setEditing(false);

      toast.success("Store information refreshed successfully.");
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Failed to load your store.";

      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  // Start editing.
  const handleEdit = () => {
    if (!store) return;

    setForm(createFormData(store));
    setEditing(true);
  };

  // Cancel editing.
  const handleCancel = () => {
    if (store) {
      setForm(createFormData(store));
    }

    setEditing(false);
  };

  // Update normal form fields.
  const handleChange = (
    field: keyof Omit<StoreForm, "address">,
    value: string
  ) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  // Update address fields.
  const handleAddressChange = (
    field: keyof StoreForm["address"],
    value: string
  ) => {
    setForm((previous) => ({
      ...previous,
      address: {
        ...previous.address,
        [field]: value,
      },
    }));
  };

  // Save store information.
  const handleSave = async () => {
    if (!form.name.trim()) {
      toast.error("Store name is required.");
      return;
    }

    if (!form.description.trim()) {
      toast.error("Store description is required.");
      return;
    }

    if (!form.phone.trim()) {
      toast.error("Phone number is required.");
      return;
    }

    if (!form.address.street.trim()) {
      toast.error("Street address is required.");
      return;
    }

    if (!form.address.city.trim()) {
      toast.error("City is required.");
      return;
    }

    if (!form.address.country.trim()) {
      toast.error("Country is required.");
      return;
    }

    if (
      form.email.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())
    ) {
      toast.error("Please enter a valid email address.");
      return;
    }

    if (
      form.logo.trim() &&
      !/^https?:\/\/.+/i.test(form.logo.trim())
    ) {
      toast.error("Please enter a valid Logo URL.");
      return;
    }

    if (
      form.banner.trim() &&
      !/^https?:\/\/.+/i.test(form.banner.trim())
    ) {
      toast.error("Please enter a valid Banner URL.");
      return;
    }

    setSaving(true);

    try {
      const payload: Partial<StoreInput> = {
        name: form.name.trim(),
        description: form.description.trim(),
        logo: form.logo.trim(),
        banner: form.banner.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        address: {
          street: form.address.street.trim(),
          city: form.address.city.trim(),
          postalCode: form.address.postalCode.trim(),
          country: form.address.country.trim(),
        },
      };

      const updatedStore = await runWithFreshToken((token) =>
        updateMyStore(payload, token)
      );

      setStore(updatedStore);
      setForm(createFormData(updatedStore));
      setEditing(false);

      toast.success("Store updated successfully!");
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Failed to update store.";

      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  // Loading UI.
  if (loading || isTokenLoading) {
    return (
      <div className="flex min-h-100 flex-col items-center justify-center gap-3 p-6">
        <Loader2 className="h-9 w-9 animate-spin text-primary" />

        <p className="text-sm font-medium text-muted-foreground">
          Loading your store information...
        </p>

        <p className="text-xs text-muted-foreground">
          Please wait a moment.
        </p>
      </div>
    );
  }

  // Error UI.
  if (error || !store) {
    return (
      <div className="space-y-4 p-4 md:p-6">
        <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-700">
          <div className="flex items-center gap-2 font-semibold">
            <AlertCircle className="h-5 w-5" />
            Unable to load your store
          </div>

          <p className="mt-2 text-sm">
            {error || "No store has been assigned to your account."}
          </p>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw
            className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
          />
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4 md:p-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            My Store
          </h1>

          <p className="mt-1 text-sm text-muted-foreground">
            Manage your store profile and business information.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {!editing ? (
            <>
              <button
                type="button"
                onClick={handleRefresh}
                disabled={loading}
                className="inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium hover:bg-muted disabled:opacity-60"
              >
                <RefreshCw className="h-4 w-4" />
                Refresh
              </button>

              <button
                type="button"
                onClick={handleEdit}
                className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
              >
                <Pencil className="h-4 w-4" />
                Edit Store
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={handleCancel}
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium hover:bg-muted disabled:opacity-60"
              >
                <X className="h-4 w-4" />
                Cancel
              </button>

              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}

                {saving ? "Saving..." : "Save Changes"}
              </button>
            </>
          )}
        </div>
      </div>

      {/* Store Banner */}
      <div className="relative overflow-hidden rounded-2xl border bg-card">
        <div className="relative h-48 bg-muted sm:h-64">
          {store.banner ? (
            <Image
              src={store.banner}
              alt={`${store.name} banner`}
              fill
              unoptimized
              className="object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center">
              <StoreIcon className="h-16 w-16 text-muted-foreground/40" />
            </div>
          )}

          <div className="absolute inset-0 bg-linear-to-t from-black/60 to-transparent" />
        </div>

        <div className="relative flex flex-col gap-4 p-5 sm:flex-row sm:items-end">
          <div className="-mt-16 flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-4 border-card bg-background shadow-md">
            {store.logo ? (
              <Image
                src={store.logo}
                alt={`${store.name} logo`}
                width={96}
                height={96}
                unoptimized
                className="h-full w-full object-cover"
              />
            ) : (
              <StoreIcon className="h-10 w-10 text-primary" />
            )}
          </div>

          <div className="min-w-0 flex-1">
            <h2 className="text-xl font-bold">{store.name}</h2>

            <p className="mt-1 text-sm text-muted-foreground">
              {store.slug}
            </p>
          </div>

          <span
            className={`w-fit rounded-full px-3 py-1.5 text-xs font-semibold ${
              store.isActive
                ? "bg-green-100 text-green-700"
                : "bg-red-100 text-red-700"
            }`}
          >
            {store.isActive ? "Active Store" : "Inactive Store"}
          </span>
        </div>
      </div>

      {/* Edit Form */}
      {editing && (
        <div className="space-y-5 rounded-xl border bg-card p-5">
          <div>
            <h2 className="text-lg font-semibold">
              Edit Store Information
            </h2>

            <p className="mt-1 text-sm text-muted-foreground">
              Update your store profile and contact details.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label className={labelClass}>Store Name *</label>

              <input
                type="text"
                value={form.name}
                onChange={(e) =>
                  handleChange("name", e.target.value)
                }
                className={inputClass}
                placeholder="Enter store name"
                maxLength={100}
              />
            </div>

            <div>
              <label className={labelClass}>Phone Number *</label>

              <input
                type="tel"
                value={form.phone}
                onChange={(e) =>
                  handleChange("phone", e.target.value)
                }
                className={inputClass}
                placeholder="Enter phone number"
                maxLength={20}
              />
            </div>

            <div className="md:col-span-2">
              <label className={labelClass}>
                Store Description *
              </label>

              <textarea
                value={form.description}
                onChange={(e) =>
                  handleChange("description", e.target.value)
                }
                className={inputClass}
                rows={4}
                placeholder="Describe your store..."
                maxLength={1000}
              />
            </div>

            <div>
              <label className={labelClass}>Logo URL</label>

              <input
                type="url"
                value={form.logo}
                onChange={(e) =>
                  handleChange("logo", e.target.value)
                }
                className={inputClass}
                placeholder="https://example.com/logo.png"
              />
            </div>

            <div>
              <label className={labelClass}>Banner URL</label>

              <input
                type="url"
                value={form.banner}
                onChange={(e) =>
                  handleChange("banner", e.target.value)
                }
                className={inputClass}
                placeholder="https://example.com/banner.jpg"
              />
            </div>

            <div className="md:col-span-2">
              <label className={labelClass}>Store Email</label>

              <input
                type="email"
                value={form.email}
                onChange={(e) =>
                  handleChange("email", e.target.value)
                }
                className={inputClass}
                placeholder="store@example.com"
              />
            </div>
          </div>

          <div className="border-t pt-5">
            <h3 className="mb-4 font-semibold">
              Store Address
            </h3>

            <div className="grid gap-5 md:grid-cols-2">
              <div className="md:col-span-2">
                <label className={labelClass}>
                  Street Address *
                </label>

                <input
                  type="text"
                  value={form.address.street}
                  onChange={(e) =>
                    handleAddressChange("street", e.target.value)
                  }
                  className={inputClass}
                  placeholder="Enter street address"
                />
              </div>

              <div>
                <label className={labelClass}>City *</label>

                <input
                  type="text"
                  value={form.address.city}
                  onChange={(e) =>
                    handleAddressChange("city", e.target.value)
                  }
                  className={inputClass}
                  placeholder="Enter city"
                />
              </div>

              <div>
                <label className={labelClass}>
                  Postal Code
                </label>

                <input
                  type="text"
                  value={form.address.postalCode}
                  onChange={(e) =>
                    handleAddressChange(
                      "postalCode",
                      e.target.value
                    )
                  }
                  className={inputClass}
                  placeholder="Enter postal code"
                />
              </div>

              <div className="md:col-span-2">
                <label className={labelClass}>Country *</label>

                <input
                  type="text"
                  value={form.address.country}
                  onChange={(e) =>
                    handleAddressChange("country", e.target.value)
                  }
                  className={inputClass}
                  placeholder="Enter country"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap justify-end gap-3 border-t pt-5">
            <button
              type="button"
              onClick={handleCancel}
              disabled={saving}
              className="rounded-lg border px-4 py-2 text-sm font-medium hover:bg-muted disabled:opacity-60"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}

              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </div>
      )}

      {/* Store Description */}
      <div className="rounded-xl border bg-card p-5">
        <div className="flex items-center gap-2">
          <StoreIcon className="h-5 w-5 text-primary" />

          <h2 className="font-semibold">About Store</h2>
        </div>

        <p className="mt-3 text-sm leading-7 text-muted-foreground">
          {store.description || "No store description available."}
        </p>
      </div>

      {/* Store Information */}
      <div className="grid gap-5 lg:grid-cols-2">
        {/* Contact Information */}
        <div className="rounded-xl border bg-card p-5">
          <h2 className="mb-5 font-semibold">
            Contact Information
          </h2>

          <div className="space-y-5">
            <div className="flex items-start gap-3">
              <div className="rounded-lg bg-primary/10 p-2">
                <Phone className="h-4 w-4 text-primary" />
              </div>

              <div>
                <p className="text-xs text-muted-foreground">
                  Phone
                </p>

                <p className="mt-1 text-sm font-medium">
                  {store.phone || "Not provided"}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="rounded-lg bg-primary/10 p-2">
                <Mail className="h-4 w-4 text-primary" />
              </div>

              <div>
                <p className="text-xs text-muted-foreground">
                  Email
                </p>

                <p className="mt-1 break-all text-sm font-medium">
                  {store.email || "Not provided"}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="rounded-lg bg-primary/10 p-2">
                <Globe className="h-4 w-4 text-primary" />
              </div>

              <div>
                <p className="text-xs text-muted-foreground">
                  Store Slug
                </p>

                <p className="mt-1 text-sm font-medium">
                  {store.slug}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Address Information */}
        <div className="rounded-xl border bg-card p-5">
          <h2 className="mb-5 font-semibold">Store Address</h2>

          <div className="flex items-start gap-3">
            <div className="rounded-lg bg-primary/10 p-2">
              <MapPin className="h-4 w-4 text-primary" />
            </div>

            <div className="space-y-2 text-sm">
              <p className="font-medium">
                {store.address.street}
              </p>

              <p className="text-muted-foreground">
                {store.address.city}
                {store.address.postalCode
                  ? `, ${store.address.postalCode}`
                  : ""}
              </p>

              <p className="text-muted-foreground">
                {store.address.country}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Store Details */}
      <div className="rounded-xl border bg-card p-5">
        <h2 className="mb-5 font-semibold">Store Details</h2>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <p className="text-xs text-muted-foreground">
              Store ID
            </p>

            <p className="mt-1 break-all text-sm font-medium">
              {store._id}
            </p>
          </div>

          <div>
            <p className="text-xs text-muted-foreground">
              Manager ID
            </p>

            <p className="mt-1 break-all text-sm font-medium">
              {store.managerId || "Not assigned"}
            </p>
          </div>

          <div>
            <p className="flex items-center gap-2 text-xs text-muted-foreground">
              <CalendarDays className="h-4 w-4" />
              Created At
            </p>

            <p className="mt-1 text-sm font-medium">
              {new Date(store.createdAt).toLocaleDateString("en-GB")}
            </p>
          </div>

          <div>
            <p className="flex items-center gap-2 text-xs text-muted-foreground">
              <CalendarDays className="h-4 w-4" />
              Last Updated
            </p>

            <p className="mt-1 text-sm font-medium">
              {new Date(store.updatedAt).toLocaleDateString("en-GB")}
            </p>
          </div>
        </div>
      </div>

      {/* Information Notice */}
      <div className="flex items-start gap-3 rounded-xl border bg-muted/40 p-4">
        <Package className="mt-0.5 h-5 w-5 shrink-0 text-primary" />

        <div>
          <p className="text-sm font-semibold">
            Store Profile Information
          </p>

          <p className="mt-1 text-xs leading-6 text-muted-foreground">
            You can update your store profile, contact details and
            address. Store ownership, slug and activation status
            are managed separately.
          </p>
        </div>
      </div>
    </div>
  );
}

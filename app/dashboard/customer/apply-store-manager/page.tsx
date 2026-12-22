
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import { Store, ArrowLeft, Loader2, Send } from "lucide-react";

import { authClient } from "@/lib/auth-client";
import { useJwt } from "@/providers/JwtProvider";
import { apiFetch } from "@/lib/api-fetch";

export default function ApplyStoreManagerPage() {
  const router = useRouter();

  const { data: session, isPending } = authClient.useSession();
  const { accessToken, isTokenLoading, refreshAccessToken } = useJwt();

  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    storeName: "",
    storeSlug: "",
    storeDescription: "",
    logo: "",
    banner: "",
    street: "",
    city: "",
    country: "Bangladesh",
    postalCode: "",
    phone: "",
    email: "",
  });

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const generateSlug = (value: string) => {
    return value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  };

  const handleStoreNameChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const value = e.target.value;

    setFormData((prev) => ({
      ...prev,
      storeName: value,
      storeSlug: generateSlug(value),
    }));
  };

  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    if (!session) {
      router.push(
        `/login?callbackURL=${encodeURIComponent(
          "/dashboard/customer/apply-store-manager"
        )}`
      );
      return;
    }

    if (!accessToken) {
      toast.error("Authentication token is not ready.");
      return;
    }

    if (formData.storeDescription.trim().length < 20) {
      toast.error(
        "Store description must be at least 20 characters."
      );
      return;
    }

    setLoading(true);

    try {
      const payload = {
        storeName: formData.storeName.trim(),
        storeSlug: formData.storeSlug.trim(),
        storeDescription: formData.storeDescription.trim(),
        ...(formData.logo.trim()
          ? { logo: formData.logo.trim() }
          : {}),
        ...(formData.banner.trim()
          ? { banner: formData.banner.trim() }
          : {}),
        address: {
          street: formData.street.trim(),
          city: formData.city.trim(),
          country: formData.country.trim(),
          ...(formData.postalCode.trim()
            ? { postalCode: formData.postalCode.trim() }
            : {}),
        },
        phone: formData.phone.trim(),
        ...(formData.email.trim()
          ? { email: formData.email.trim() }
          : {}),
      };

      let response = await apiFetch(
        "/api/store-manager-applications",
        {
          method: "POST",
          accessToken,
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      if (response.status === 401) {
        const newToken = await refreshAccessToken();

        if (newToken) {
          response = await apiFetch(
            "/api/store-manager-applications",
            {
              method: "POST",
              accessToken: newToken,
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify(payload),
            }
          );
        }
      }

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Application submission failed."
        );
      }

      toast.success(
        result.message || "Application submitted successfully!"
      );

      router.push("/dashboard/customer/my-application");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  };

  if (isPending || isTokenLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!session) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
        <p className="text-muted-foreground">
          Please login to apply as a store manager.
        </p>
        <Link
          href="/login?callbackURL=%2Fdashboard%2Fcustomer%2Fapply-store-manager"
          className="rounded-lg bg-primary px-5 py-2.5 text-primary-foreground"
        >
          Login
        </Link>
      </div>
    );
  }

  const userRole = (
    session.user as typeof session.user & {
      role?: string;
    }
  ).role;

  if (userRole && userRole !== "customer") {
    return (
      <div className="mx-auto max-w-xl py-16 text-center">
        <Store className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
        <h2 className="text-xl font-semibold">
          Application Not Available
        </h2>
        <p className="mt-2 text-muted-foreground">
          Only customer accounts can apply for store manager.
        </p>
      </div>
    );
  }

  const inputClass =
    "w-full rounded-lg border border-input bg-background px-4 py-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20";

  const labelClass =
    "mb-2 block text-sm font-medium";

  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-12">
      <Link
        href="/dashboard/customer"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground transition hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Dashboard
      </Link>

      <div className="rounded-2xl border bg-card p-6 shadow-sm sm:p-8">
        <div className="mb-8 flex items-start gap-4">
          <div className="rounded-xl bg-primary/10 p-3">
            <Store className="h-7 w-7 text-primary" />
          </div>

          <div>
            <h1 className="text-2xl font-bold">
              Apply for Store Manager
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Submit your store information for admin review.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-7">
          <section className="space-y-4">
            <h2 className="border-b pb-3 text-lg font-semibold">
              Store Information
            </h2>

            <div>
              <label className={labelClass}>
                Store Name *
              </label>
              <input
                name="storeName"
                value={formData.storeName}
                onChange={handleStoreNameChange}
                className={inputClass}
                placeholder="Example: Fresh Grocery Store"
                minLength={3}
                maxLength={100}
                required
              />
            </div>

            <div>
              <label className={labelClass}>
                Store Slug *
              </label>
              <input
                name="storeSlug"
                value={formData.storeSlug}
                onChange={handleChange}
                className={inputClass}
                placeholder="fresh-grocery-store"
                pattern="[a-z0-9]+(-[a-z0-9]+)*"
                minLength={3}
                maxLength={100}
                required
              />
              <p className="mt-1 text-xs text-muted-foreground">
                Lowercase letters, numbers and hyphens only.
              </p>
            </div>

            <div>
              <label className={labelClass}>
                Store Description *
              </label>
              <textarea
                name="storeDescription"
                value={formData.storeDescription}
                onChange={handleChange}
                className={inputClass}
                placeholder="Describe your store and the products you plan to sell..."
                rows={5}
                minLength={20}
                maxLength={1000}
                required
              />
              <p className="mt-1 text-xs text-muted-foreground">
                Minimum 20 characters.
              </p>
            </div>

            <div>
              <label className={labelClass}>
                Logo URL
              </label>
              <input
                name="logo"
                type="url"
                value={formData.logo}
                onChange={handleChange}
                className={inputClass}
                placeholder="https://example.com/logo.png"
              />
            </div>

            <div>
              <label className={labelClass}>
                Banner URL
              </label>
              <input
                name="banner"
                type="url"
                value={formData.banner}
                onChange={handleChange}
                className={inputClass}
                placeholder="https://example.com/banner.png"
              />
            </div>
          </section>

          <section className="space-y-4">
            <h2 className="border-b pb-3 text-lg font-semibold">
              Store Address
            </h2>

            <div>
              <label className={labelClass}>
                Street Address *
              </label>
              <input
                name="street"
                value={formData.street}
                onChange={handleChange}
                className={inputClass}
                placeholder="House, road and area"
                required
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={labelClass}>
                  City *
                </label>
                <input
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="Dhaka"
                  required
                />
              </div>

              <div>
                <label className={labelClass}>
                  Country *
                </label>
                <input
                  name="country"
                  value={formData.country}
                  onChange={handleChange}
                  className={inputClass}
                  required
                />
              </div>
            </div>

            <div>
              <label className={labelClass}>
                Postal Code
              </label>
              <input
                name="postalCode"
                value={formData.postalCode}
                onChange={handleChange}
                className={inputClass}
                placeholder="1200"
              />
            </div>
          </section>

          <section className="space-y-4">
            <h2 className="border-b pb-3 text-lg font-semibold">
              Contact Information
            </h2>

            <div>
              <label className={labelClass}>
                Phone Number *
              </label>
              <input
                name="phone"
                type="tel"
                value={formData.phone}
                onChange={handleChange}
                className={inputClass}
                placeholder="+8801XXXXXXXXX"
                minLength={7}
                maxLength={20}
                required
              />
            </div>

            <div>
              <label className={labelClass}>
                Store Email
              </label>
              <input
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                className={inputClass}
                placeholder="store@example.com"
              />
            </div>
          </section>

          <div className="rounded-lg bg-muted/50 p-4 text-sm text-muted-foreground">
            Your application will be reviewed by an administrator.
            You will become a store manager only after approval.
          </div>

          <button
            type="submit"
            disabled={loading || !accessToken}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-5 py-3 font-medium text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                Submitting...
              </>
            ) : (
              <>
                <Send className="h-5 w-5" />
                Submit Application
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}

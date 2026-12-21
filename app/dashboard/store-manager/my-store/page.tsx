
"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";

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
} from "lucide-react";

import { getMyStore } from "@/lib/store-api";
import type { Store } from "@/lib/store-api";

export default function MyStorePage() {
  const [store, setStore] = useState<Store | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // API request without changing React state
  const fetchStoreData = useCallback(async () => {
    return await getMyStore();
  }, []);

  // Initial data loading
  useEffect(() => {
    let cancelled = false;

    const loadStore = async () => {
      try {
        const data = await fetchStoreData();

        if (!cancelled) {
          setStore(data);
          setError("");
        }
      } catch (err) {
        if (!cancelled) {
          setStore(null);
          setError(
            err instanceof Error
              ? err.message
              : "Failed to load your store."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void loadStore();

    return () => {
      cancelled = true;
    };
  }, [fetchStoreData]);

  // Manual refresh
  const handleRefresh = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await fetchStoreData();

      setStore(data);
      setError("");
    } catch (err) {
      setStore(null);

      setError(
        err instanceof Error
          ? err.message
          : "Failed to load your store."
      );
    } finally {
      setLoading(false);
    }
  };

  // Loading UI
  if (loading) {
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

  // Error UI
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
          <RefreshCw className="h-4 w-4" />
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
            View your store profile and business information.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={loading}
          className="inline-flex items-center gap-2 self-start rounded-lg border px-4 py-2 text-sm font-medium hover:bg-muted disabled:opacity-60"
        >
          <RefreshCw
            className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
          />
          Refresh
        </button>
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
            <h2 className="text-xl font-bold">
              {store.name}
            </h2>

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

      {/* Store Description */}
      <div className="rounded-xl border bg-card p-5">
        <div className="flex items-center gap-2">
          <StoreIcon className="h-5 w-5 text-primary" />

          <h2 className="font-semibold">
            About Store
          </h2>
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
          <h2 className="mb-5 font-semibold">
            Store Address
          </h2>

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
        <h2 className="mb-5 font-semibold">
          Store Details
        </h2>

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
            This page displays the store information assigned to your
            manager account. Contact the administrator if your store
            information needs to be changed.
          </p>
        </div>
      </div>

    </div>
  );
}

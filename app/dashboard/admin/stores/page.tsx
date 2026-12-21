
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { authClient } from "@/lib/auth-client";
import {
  getAllStores,
  createStore,
  updateStore,
  deactivateStore,
  activateStore,
  type Store,
  type StoreInput,
} from "@/lib/store-api";

import {
  Plus,
  Search,
  Pencil,
  Power,
  Store as StoreIcon,
  Loader2,
  ImageIcon,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  X,
  MapPin,
  Phone,
  Mail,
} from "lucide-react";
import Image from "next/image";

const ITEMS_PER_PAGE = 8;

type StoreFormData = {
  name: string;
  slug: string;
  description: string;
  logo: string;
  banner: string;
  managerId: string;
  street: string;
  city: string;
  postalCode: string;
  country: string;
  phone: string;
  email: string;
};

const initialForm: StoreFormData = {
  name: "",
  slug: "",
  description: "",
  logo: "",
  banner: "",
  managerId: "",
  street: "",
  city: "",
  postalCode: "",
  country: "Bangladesh",
  phone: "",
  email: "",
};

export default function AdminStoresPage() {
  const { data: session, isPending } = authClient.useSession();

  const userRole = (session?.user as { role?: string } | undefined)?.role;

  const [stores, setStores] = useState<Store[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingStore, setEditingStore] = useState<Store | null>(null);
  const [form, setForm] = useState<StoreFormData>(initialForm);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadStores = useCallback(async () => {
  try {
    const data = await getAllStores();
    setStores(data);
    setError("");
  } catch (err) {
    setError(
      err instanceof Error ? err.message : "Failed to load stores"
    );
  } finally {
    setLoading(false);
  }
}, []);
useEffect(() => {
  if (isPending || userRole !== "admin") return;

  let cancelled = false;

  const fetchStores = async () => {
    try {
      const data = await getAllStores();

      if (!cancelled) {
        setStores(data);
        setError("");
      }
    } catch (err) {
      if (!cancelled) {
        setError(
          err instanceof Error ? err.message : "Failed to load stores"
        );
      }
    } finally {
      if (!cancelled) {
        setLoading(false);
      }
    }
  };

  void fetchStores();

  return () => {
    cancelled = true;
  };
}, [isPending, userRole]);
  const filteredStores = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    if (!keyword) return stores;

    return stores.filter((store) => {
      const name = store.name?.toLowerCase() ?? "";
      const slug = store.slug?.toLowerCase() ?? "";
      const city = store.address?.city?.toLowerCase() ?? "";

      return (
        name.includes(keyword) ||
        slug.includes(keyword) ||
        city.includes(keyword)
      );
    });
  }, [stores, search]);

  const totalPages = Math.ceil(filteredStores.length / ITEMS_PER_PAGE);

  const safeCurrentPage = Math.min(
    currentPage,
    Math.max(totalPages, 1)
  );

  const paginatedStores = useMemo(() => {
    const startIndex = (safeCurrentPage - 1) * ITEMS_PER_PAGE;

    return filteredStores.slice(
      startIndex,
      startIndex + ITEMS_PER_PAGE
    );
  }, [filteredStores, safeCurrentPage]);

  const startItem =
    filteredStores.length === 0
      ? 0
      : (safeCurrentPage - 1) * ITEMS_PER_PAGE + 1;

  const endItem = Math.min(
    safeCurrentPage * ITEMS_PER_PAGE,
    filteredStores.length
  );

  const activeStores = stores.filter((store) => store.isActive).length;
  const inactiveStores = stores.length - activeStores;

  const updateForm = (
    field: keyof StoreFormData,
    value: string
  ) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    if (field === "name" && !editingStore) {
      const slug = value
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");

      setForm((previous) => ({
        ...previous,
        name: value,
        slug,
      }));
    }
  };

  const openCreateDialog = () => {
    setEditingStore(null);
    setForm(initialForm);
    setError("");
    setSuccess("");
    setDialogOpen(true);
  };

  const openEditDialog = (store: Store) => {
    setEditingStore(store);

    setForm({
      name: store.name ?? "",
      slug: store.slug ?? "",
      description: store.description ?? "",
      logo: store.logo ?? "",
      banner: store.banner ?? "",
      managerId: store.managerId ?? "",
      street: store.address?.street ?? "",
      city: store.address?.city ?? "",
      postalCode: store.address?.postalCode ?? "",
      country: store.address?.country ?? "Bangladesh",
      phone: store.phone ?? "",
      email: store.email ?? "",
    });

    setError("");
    setSuccess("");
    setDialogOpen(true);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const payload: StoreInput = {
        name: form.name.trim(),
        slug: form.slug.trim(),
        description: form.description.trim(),
        logo: form.logo.trim(),
        banner: form.banner.trim(),
        managerId: form.managerId.trim(),
        address: {
          street: form.street.trim(),
          city: form.city.trim(),
          postalCode: form.postalCode.trim(),
          country: form.country.trim(),
        },
        phone: form.phone.trim(),
        email: form.email.trim(),
      };

      if (editingStore) {
        await updateStore(editingStore._id, payload);
        setSuccess("Store updated successfully.");
      } else {
        await createStore(payload);
        setSuccess("Store created successfully.");
      }

      setDialogOpen(false);
      setEditingStore(null);
      setForm(initialForm);
      setCurrentPage(1);

      await loadStores();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (store: Store) => {
    const action = store.isActive ? "deactivate" : "activate";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} "${store.name}"?`
    );

    if (!confirmed) return;

    try {
      setActionLoading(store._id);
      setError("");
      setSuccess("");

      if (store.isActive) {
        await deactivateStore(store._id);
        setSuccess("Store deactivated successfully.");
      } else {
        await activateStore(store._id);
        setSuccess("Store activated successfully.");
      }

      await loadStores();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update store status"
      );
    } finally {
      setActionLoading(null);
    }
  };

  if (isPending) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (userRole !== "admin") {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
        <StoreIcon className="h-12 w-12 text-muted-foreground" />
        <h2 className="text-xl font-bold">Access Denied</h2>
        <p className="text-sm text-muted-foreground">
          You do not have permission to access this page.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Store Management
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Create, manage and monitor all marketplace stores.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateDialog}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90"
        >
          <Plus className="h-4 w-4" />
          Add New Store
        </button>
      </div>

      {/* Alerts */}
      {error && !dialogOpen && (
        <div className="flex items-center justify-between gap-3 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-950/30 dark:text-red-300">
          <span>{error}</span>
          <button onClick={() => setError("")} type="button">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {success && (
        <div className="flex items-center justify-between gap-3 rounded-lg border border-green-300 bg-green-50 px-4 py-3 text-sm text-green-700 dark:bg-green-950/30 dark:text-green-300">
          <span>{success}</span>
          <button onClick={() => setSuccess("")} type="button">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-xl border bg-card p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">Total Stores</p>
            <StoreIcon className="h-5 w-5 text-primary" />
          </div>
          <p className="mt-3 text-3xl font-bold">{stores.length}</p>
        </div>

        <div className="rounded-xl border bg-card p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">Active Stores</p>
            <span className="h-2.5 w-2.5 rounded-full bg-green-500" />
          </div>
          <p className="mt-3 text-3xl font-bold text-green-600">
            {activeStores}
          </p>
        </div>

        <div className="rounded-xl border bg-card p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">Inactive Stores</p>
            <span className="h-2.5 w-2.5 rounded-full bg-gray-400" />
          </div>
          <p className="mt-3 text-3xl font-bold text-muted-foreground">
            {inactiveStores}
          </p>
        </div>
      </div>

      {/* Store Table */}
      <div className="overflow-hidden rounded-xl border bg-card">
        <div className="flex flex-col justify-between gap-3 border-b p-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-semibold">All Stores</h2>
            <p className="text-xs text-muted-foreground">
              Manage your marketplace stores here.
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search stores..."
                className="h-10 w-full rounded-lg border bg-background pl-9 pr-3 text-sm outline-none focus:border-primary sm:w-64"
              />
            </div>

            <button
              type="button"
              onClick={() => void loadStores()}
              disabled={loading}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border px-3 text-sm hover:bg-muted disabled:opacity-50"
            >
              <RefreshCw
                className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
              />
              Refresh
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex min-h-64 items-center justify-center">
            <Loader2 className="h-7 w-7 animate-spin text-primary" />
          </div>
        ) : filteredStores.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center gap-3 px-4 text-center">
            <StoreIcon className="h-12 w-12 text-muted-foreground/50" />
            <h3 className="font-semibold">No stores found</h3>
            <p className="text-sm text-muted-foreground">
              {search
                ? "Try another search keyword."
                : "Add your first store to get started."}
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-212.5 text-left text-sm">
                <thead className="bg-muted/50 text-xs uppercase text-muted-foreground">
                  <tr>
                    <th className="px-5 py-4 font-semibold">Store</th>
                    <th className="px-5 py-4 font-semibold">Location</th>
                    <th className="px-5 py-4 font-semibold">Contact</th>
                    <th className="px-5 py-4 font-semibold">Status</th>
                    <th className="px-5 py-4 text-right font-semibold">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y">
                  {paginatedStores.map((store) => (
                    <tr
                      key={store._id}
                      className="transition-colors hover:bg-muted/30"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          {store.logo ? (
                            <Image 
                            width={44}
                            height={44}
                              src={store.logo}
                              alt={store.name}
                              className="h-11 w-11 rounded-lg border object-cover"
                            />
                          ) : (
                            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-muted">
                              <ImageIcon className="h-5 w-5 text-muted-foreground" />
                            </div>
                          )}

                          <div className="min-w-0">
                            <p className="font-semibold">{store.name}</p>
                            <p className="max-w-48 truncate text-xs text-muted-foreground">
                              /{store.slug}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <MapPin className="h-4 w-4 shrink-0" />
                          <span>{store.address?.city || "N/A"}</span>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <div className="space-y-1">
                          <p className="flex items-center gap-2 text-muted-foreground">
                            <Phone className="h-3.5 w-3.5" />
                            {store.phone || "N/A"}
                          </p>
                          <p className="flex items-center gap-2 text-xs text-muted-foreground">
                            <Mail className="h-3.5 w-3.5" />
                            {store.email || "N/A"}
                          </p>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        {store.isActive ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-green-100 px-2.5 py-1 text-xs font-medium text-green-700 dark:bg-green-950/40 dark:text-green-400">
                            <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
                            Active
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-600 dark:bg-gray-800 dark:text-gray-300">
                            <span className="h-1.5 w-1.5 rounded-full bg-gray-400" />
                            Inactive
                          </span>
                        )}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => openEditDialog(store)}
                            title="Edit store"
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border hover:bg-muted"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>

                          <button
                            type="button"
                            onClick={() => void handleToggleStatus(store)}
                            disabled={actionLoading === store._id}
                            title={
                              store.isActive
                                ? "Deactivate store"
                                : "Activate store"
                            }
                            className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border disabled:opacity-50 ${
                              store.isActive
                                ? "text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
                                : "text-green-600 hover:bg-green-50 dark:hover:bg-green-950/30"
                            }`}
                          >
                            {actionLoading === store._id ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Power className="h-4 w-4" />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex flex-col gap-3 border-t px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-muted-foreground">
                Showing{" "}
                <span className="font-semibold text-foreground">
                  {startItem}
                </span>{" "}
                to{" "}
                <span className="font-semibold text-foreground">
                  {endItem}
                </span>{" "}
                of{" "}
                <span className="font-semibold text-foreground">
                  {filteredStores.length}
                </span>{" "}
                stores
              </p>

              <div className="flex flex-wrap items-center gap-1">
                <button
                  type="button"
                  onClick={() =>
                    setCurrentPage((page) => Math.max(1, page - 1))
                  }
                  disabled={safeCurrentPage <= 1}
                  className="inline-flex h-9 items-center gap-1 rounded-lg border px-3 text-sm hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Previous
                </button>

                {Array.from({ length: totalPages }, (_, index) => index + 1).map(
                  (page) => (
                    <button
                      key={page}
                      type="button"
                      onClick={() => setCurrentPage(page)}
                      className={`h-9 min-w-9 rounded-lg border px-3 text-sm ${
                        safeCurrentPage === page
                          ? "border-primary bg-primary text-primary-foreground"
                          : "hover:bg-muted"
                      }`}
                    >
                      {page}
                    </button>
                  )
                )}

                <button
                  type="button"
                  onClick={() =>
                    setCurrentPage((page) =>
                      Math.min(totalPages, page + 1)
                    )
                  }
                  disabled={safeCurrentPage >= totalPages}
                  className="inline-flex h-9 items-center gap-1 rounded-lg border px-3 text-sm hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Create / Edit Dialog */}
      {dialogOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-5"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !saving) {
              setDialogOpen(false);
            }
          }}
        >
          <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-xl border bg-background shadow-xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b bg-background px-5 py-4">
              <div>
                <h2 className="text-lg font-bold">
                  {editingStore ? "Edit Store" : "Create New Store"}
                </h2>
                <p className="text-xs text-muted-foreground">
                  Enter the store information below.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setDialogOpen(false)}
                disabled={saving}
                className="rounded-lg p-2 hover:bg-muted disabled:opacity-50"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-5">
              {error && (
                <div className="rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/30 dark:text-red-300">
                  {error}
                </div>
              )}

              {/* Basic Information */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold">Basic Information</h3>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-sm font-medium">
                      Store Name *
                    </label>
                    <input
                      required
                      minLength={2}
                      value={form.name}
                      onChange={(e) => updateForm("name", e.target.value)}
                      placeholder="Example: Fresh Mart"
                      className="h-10 w-full rounded-lg border bg-background px-3 text-sm outline-none focus:border-primary"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-medium">
                      Store Slug *
                    </label>
                    <input
                      required
                      value={form.slug}
                      onChange={(e) => updateForm("slug", e.target.value)}
                      placeholder="fresh-mart"
                      className="h-10 w-full rounded-lg border bg-background px-3 text-sm outline-none focus:border-primary"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    value={form.description}
                    onChange={(e) =>
                      updateForm("description", e.target.value)
                    }
                    placeholder="Write a short description..."
                    className="w-full rounded-lg border bg-background px-3 py-2 text-sm outline-none focus:border-primary"
                  />
                </div>
              </div>

              {/* Images */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold">Store Images</h3>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-sm font-medium">
                      Logo URL
                    </label>
                    <input
                      value={form.logo}
                      onChange={(e) => updateForm("logo", e.target.value)}
                      placeholder="https://example.com/logo.png"
                      className="h-10 w-full rounded-lg border bg-background px-3 text-sm outline-none focus:border-primary"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-medium">
                      Banner URL
                    </label>
                    <input
                      value={form.banner}
                      onChange={(e) => updateForm("banner", e.target.value)}
                      placeholder="https://example.com/banner.png"
                      className="h-10 w-full rounded-lg border bg-background px-3 text-sm outline-none focus:border-primary"
                    />
                  </div>
                </div>
              </div>

              {/* Manager */}
              <div>
                <h3 className="mb-3 text-sm font-semibold">
                  Store Manager
                </h3>
                <label className="mb-1.5 block text-sm font-medium">
                  Manager User ID
                </label>
                <input
                  value={form.managerId}
                  onChange={(e) => updateForm("managerId", e.target.value)}
                  placeholder="Enter Better Auth user ID"
                  className="h-10 w-full rounded-lg border bg-background px-3 text-sm outline-none focus:border-primary"
                />
                <p className="mt-1 text-xs text-muted-foreground">
                  Enter the user ID of the store manager.
                </p>
              </div>

              {/* Address */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold">Store Address</h3>

                <div>
                  <label className="mb-1.5 block text-sm font-medium">
                    Street *
                  </label>
                  <input
                    required
                    value={form.street}
                    onChange={(e) => updateForm("street", e.target.value)}
                    placeholder="House, road, area"
                    className="h-10 w-full rounded-lg border bg-background px-3 text-sm outline-none focus:border-primary"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-sm font-medium">
                      City *
                    </label>
                    <input
                      required
                      value={form.city}
                      onChange={(e) => updateForm("city", e.target.value)}
                      placeholder="Dhaka"
                      className="h-10 w-full rounded-lg border bg-background px-3 text-sm outline-none focus:border-primary"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-medium">
                      Postal Code
                    </label>
                    <input
                      value={form.postalCode}
                      onChange={(e) =>
                        updateForm("postalCode", e.target.value)
                      }
                      placeholder="1207"
                      className="h-10 w-full rounded-lg border bg-background px-3 text-sm outline-none focus:border-primary"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium">
                    Country *
                  </label>
                  <input
                    required
                    value={form.country}
                    onChange={(e) => updateForm("country", e.target.value)}
                    className="h-10 w-full rounded-lg border bg-background px-3 text-sm outline-none focus:border-primary"
                  />
                </div>
              </div>

              {/* Contact */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold">Contact Information</h3>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-sm font-medium">
                      Phone
                    </label>
                    <input
                      value={form.phone}
                      onChange={(e) => updateForm("phone", e.target.value)}
                      placeholder="+8801XXXXXXXXX"
                      className="h-10 w-full rounded-lg border bg-background px-3 text-sm outline-none focus:border-primary"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-medium">
                      Email
                    </label>
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => updateForm("email", e.target.value)}
                      placeholder="store@example.com"
                      className="h-10 w-full rounded-lg border bg-background px-3 text-sm outline-none focus:border-primary"
                    />
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-col-reverse gap-2 border-t pt-4 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setDialogOpen(false)}
                  disabled={saving}
                  className="rounded-lg border px-4 py-2.5 text-sm font-medium hover:bg-muted disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-50"
                >
                  {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                  {saving
                    ? "Saving..."
                    : editingStore
                      ? "Update Store"
                      : "Create Store"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

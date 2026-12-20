
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  Store,
  MapPin,
  Phone,
  Mail,
  Globe,
  Pencil,
  Save,
  X,
  Loader2,
  AlertCircle,
  RefreshCw,
  Building2,
  CheckCircle2,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";
import {
  getMyStore,
  updateMyStore,
} from "@/lib/store-api";
import type { Store as StoreType, StoreInput } from "@/lib/store-api";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";

type StoreFormData = {
  name: string;
  slug: string;
  description: string;
  logo: string;
  banner: string;
  phone: string;
  email: string;
  street: string;
  city: string;
  postalCode: string;
  country: string;
};

const emptyForm: StoreFormData = {
  name: "",
  slug: "",
  description: "",
  logo: "",
  banner: "",
  phone: "",
  email: "",
  street: "",
  city: "",
  postalCode: "",
  country: "",
};

export default function StoreProfilePage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [store, setStore] = useState<StoreType | null>(null);
  const [form, setForm] = useState<StoreFormData>(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const user = session?.user;
  const role =
    (user as typeof user & { role?: string })?.role || "customer";

  useEffect(() => {
    if (isPending) return;

    if (!session) {
      router.replace("/sign-in?callbackURL=/dashboard/store");
      return;
    }

    if (role === "admin") {
      router.replace("/dashboard/admin");
      return;
    }

    if (role === "customer") {
      router.replace("/dashboard/customer");
    }
  }, [isPending, session, role, router]);

  const fillForm = (data: StoreType) => {
    setForm({
      name: data.name || "",
      slug: data.slug || "",
      description: data.description || "",
      logo: data.logo || "",
      banner: data.banner || "",
      phone: data.phone || "",
      email: data.email || "",
      street: data.address?.street || "",
      city: data.address?.city || "",
      postalCode: data.address?.postalCode || "",
      country: data.address?.country || "",
    });
  };
const fetchStore = async () => {
  try {
    setLoading(true);
    setError("");

    const data = await getMyStore();

    setStore(data);
    fillForm(data);
  } catch (err) {
    setError(
      err instanceof Error
        ? err.message
        : "Failed to load store information."
    );
  } finally {
    setLoading(false);
  }
};
useEffect(() => {
  if (isPending || !session || role !== "store_manager") {
    return;
  }

  let cancelled = false;

  const loadStore = async () => {
    try {
      const data = await getMyStore();

      if (!cancelled) {
        setStore(data);
        fillForm(data);
      }
    } catch (err) {
      if (!cancelled) {
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load store information."
        );
      }
    } finally {
      if (!cancelled) {
        setLoading(false);
      }
    }
  };

  loadStore();

  return () => {
    cancelled = true;
  };
}, [isPending, session, role]);

  const handleChange = (
    field: keyof StoreFormData,
    value: string
  ) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleCancel = () => {
    if (store) fillForm(store);
    setEditing(false);
    setError("");
    setSuccess("");
  };

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!store) return;

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const payload: Partial<StoreInput> = {
        name: form.name.trim(),
        slug: form.slug.trim(),
        description: form.description.trim(),
        logo: form.logo.trim(),
        banner: form.banner.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        address: {
          street: form.street.trim(),
          city: form.city.trim(),
          postalCode: form.postalCode.trim(),
          country: form.country.trim(),
        },
      };

      const updatedStore = await updateMyStore(payload);

      setStore(updatedStore);
      fillForm(updatedStore);
      setEditing(false);
      setSuccess("Store information updated successfully.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to update store information."
      );
    } finally {
      setSaving(false);
    }
  };

  if (
    isPending ||
    !session ||
    role !== "store_manager" ||
    loading
  ) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="mr-2 h-6 w-6 animate-spin text-primary" />
        <span className="text-sm text-muted-foreground">
          Loading store information...
        </span>
      </div>
    );
  }

  if (!store) {
    return (
      <div className="mx-auto max-w-3xl p-6">
        <Card>
          <CardContent className="flex flex-col items-center gap-4 py-12 text-center">
            <AlertCircle className="h-12 w-12 text-destructive" />
            <h2 className="text-xl font-semibold">
              Unable to load your store
            </h2>
            <p className="text-sm text-muted-foreground">
              {error || "No store information found."}
            </p>
            <Button onClick={fetchStore}>
              <RefreshCw className="mr-2 h-4 w-4" />
              Try Again
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-4 pb-10 sm:p-6">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-muted-foreground">
            <Store className="h-4 w-4" />
            Store Management
          </div>

          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            My Store
          </h1>

          <p className="mt-1 text-sm text-muted-foreground">
            View and manage your store information.
          </p>
        </div>

        {!editing && (
          <Button onClick={() => setEditing(true)}>
            <Pencil className="mr-2 h-4 w-4" />
            Edit Store
          </Button>
        )}
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      {success && (
        <div className="flex items-center gap-2 rounded-lg border border-green-500/30 bg-green-500/5 p-4 text-sm text-green-700 dark:text-green-400">
          <CheckCircle2 className="h-4 w-4" />
          {success}
        </div>
      )}

      {/* Store Banner */}
      <Card className="overflow-hidden">
        <div className="relative h-44 bg-linear-to-r from-emerald-700 to-green-500 sm:h-56">
          {store.banner && (
            <Image
              src={store.banner}
              alt={`${store.name} banner`}
              fill
              unoptimized
              className="object-cover"
            />
          )}
          <div className="absolute inset-0 bg-black/20" />
        </div>

        <CardContent className="relative flex flex-col gap-4 p-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex items-end gap-4">
            <div className="-mt-14 flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-4 border-background bg-background shadow-lg">
              {store.logo ? (
                <Image
                  src={store.logo}
                  alt={store.name}
                  width={96}
                  height={96}
                  unoptimized
                  className="h-full w-full object-cover"
                />
              ) : (
                <Store className="h-10 w-10 text-muted-foreground" />
              )}
            </div>

            <div className="pb-1">
              <h2 className="text-xl font-bold">{store.name}</h2>
              <p className="text-sm text-muted-foreground">
                /{store.slug}
              </p>
            </div>
          </div>

          <Badge
            variant={store.isActive ? "default" : "destructive"}
            className="w-fit"
          >
            {store.isActive ? "Active Store" : "Inactive Store"}
          </Badge>
        </CardContent>
      </Card>

      {editing ? (
        /* Edit Form */
        <form onSubmit={handleSave} className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Basic Information</CardTitle>
            </CardHeader>

            <CardContent className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="name">Store Name *</Label>
                <Input
                  id="name"
                  value={form.name}
                  onChange={(e) => handleChange("name", e.target.value)}
                  required
                  maxLength={100}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="slug">Store Slug *</Label>
                <Input
                  id="slug"
                  value={form.slug}
                  onChange={(e) => handleChange("slug", e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="description">Description *</Label>
                <Textarea
                  id="description"
                  value={form.description}
                  onChange={(e) =>
                    handleChange("description", e.target.value)
                  }
                  rows={4}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="logo">Store Logo URL</Label>
                <Input
                  id="logo"
                  type="url"
                  value={form.logo}
                  onChange={(e) => handleChange("logo", e.target.value)}
                  placeholder="https://example.com/logo.png"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="banner">Store Banner URL</Label>
                <Input
                  id="banner"
                  type="url"
                  value={form.banner}
                  onChange={(e) => handleChange("banner", e.target.value)}
                  placeholder="https://example.com/banner.jpg"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Phone *</Label>
                <Input
                  id="phone"
                  value={form.phone}
                  onChange={(e) => handleChange("phone", e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={form.email}
                  onChange={(e) => handleChange("email", e.target.value)}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Store Address</CardTitle>
            </CardHeader>

            <CardContent className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="street">Street Address *</Label>
                <Input
                  id="street"
                  value={form.street}
                  onChange={(e) => handleChange("street", e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="city">City *</Label>
                <Input
                  id="city"
                  value={form.city}
                  onChange={(e) => handleChange("city", e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="postalCode">Postal Code</Label>
                <Input
                  id="postalCode"
                  value={form.postalCode}
                  onChange={(e) =>
                    handleChange("postalCode", e.target.value)
                  }
                />
              </div>

              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="country">Country *</Label>
                <Input
                  id="country"
                  value={form.country}
                  onChange={(e) => handleChange("country", e.target.value)}
                  required
                />
              </div>
            </CardContent>
          </Card>

          <div className="flex flex-wrap justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={handleCancel}
              disabled={saving}
            >
              <X className="mr-2 h-4 w-4" />
              Cancel
            </Button>

            <Button type="submit" disabled={saving}>
              {saving ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Save className="mr-2 h-4 w-4" />
              )}
              {saving ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </form>
      ) : (
        /* Store Details */
        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Store Information</CardTitle>
            </CardHeader>

            <CardContent className="space-y-5">
              <div>
                <p className="mb-1 text-sm font-medium text-muted-foreground">
                  Description
                </p>
                <p className="text-sm leading-7">
                  {store.description || "No description available."}
                </p>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="flex items-start gap-3">
                  <Phone className="mt-1 h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Phone</p>
                    <p className="font-medium">
                      {store.phone || "Not provided"}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="mt-1 h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Email</p>
                    <p className="font-medium">
                      {store.email || "Not provided"}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Globe className="mt-1 h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Store Slug</p>
                    <p className="font-medium">{store.slug}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Building2 className="mt-1 h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Store Status</p>
                    <p className="font-medium">
                      {store.isActive ? "Currently Active" : "Inactive"}
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Store Address</CardTitle>
            </CardHeader>

            <CardContent>
              <div className="flex items-start gap-3">
                <MapPin className="mt-1 h-5 w-5 shrink-0 text-muted-foreground" />
                <div className="space-y-1 text-sm">
                  <p>{store.address.street}</p>
                  <p>{store.address.city}</p>
                  {store.address.postalCode && (
                    <p>{store.address.postalCode}</p>
                  )}
                  <p>{store.address.country}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}


"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { useJwt } from "@/providers/JwtProvider";
import { apiFetch } from "@/lib/api-fetch";
import toast from "react-hot-toast";

import type { Category, CategoryInput } from "@/lib/category-api";

import {
  Plus,
  Search,
  Pencil,
  Power,
  FolderOpen,
  Loader2,
  ImageIcon,
} from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";

const emptyForm: CategoryInput = {
  name: "",
  slug: "",
  description: "",
  image: "",
  parentCategoryId: null,
  sortOrder: 0,
};

interface ApiResponse<T> {
  success?: boolean;
  message?: string;
  data?: T;
}

export default function AdminCategoriesPage() {
  const router = useRouter();

  const { data: session, isPending } = authClient.useSession();

  const {
    accessToken,
    isTokenLoading,
    refreshAccessToken,
  } = useJwt();

  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [actionId, setActionId] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);

  const [editingCategory, setEditingCategory] =
    useState<Category | null>(null);

  const [form, setForm] = useState<CategoryInput>(emptyForm);

  const [hasLoaded, setHasLoaded] = useState(false);

  const userRole = (
    session?.user as
      | { role?: string }
      | undefined
  )?.role;

  // JWT API request helper
  const runWithFreshToken = useCallback(
    async (endpoint: string, options: RequestInit = {}) => {
      let token = accessToken;

      if (!token) {
        token = await refreshAccessToken();
      }

      if (!token) {
        throw new Error(
          "Authentication required. Please login again."
        );
      }

      let response = await apiFetch(endpoint, {
        ...options,
        accessToken: token,
      });

      // Refresh JWT and retry once
      if (response.status === 401) {
        const newToken = await refreshAccessToken();

        if (!newToken) {
          throw new Error(
            "Your session has expired. Please login again."
          );
        }

        response = await apiFetch(endpoint, {
          ...options,
          accessToken: newToken,
        });
      }

      const result = (await response.json()) as ApiResponse<unknown>;

      if (!response.ok || result.success === false) {
        throw new Error(
          result.message || "Something went wrong."
        );
      }

      return result;
    },
    [accessToken, refreshAccessToken]
  );

  // Load categories
  const loadCategories = useCallback(async () => {
    try {
      const result = await runWithFreshToken(
        "/api/categories/admin/all"
      );

      const data = result.data;

      let categoryList: Category[] = [];

      if (Array.isArray(data)) {
        categoryList = data as Category[];
      } else if (
        data &&
        typeof data === "object" &&
        "categories" in data &&
        Array.isArray(data.categories)
      ) {
        categoryList = data.categories as Category[];
      }

      setCategories(categoryList);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Failed to load categories.";

      toast.error(message);

      if (
        message.toLowerCase().includes("login") ||
        message.toLowerCase().includes("session") ||
        message.toLowerCase().includes("authentication")
      ) {
        router.replace(
          `/sign-in?callbackURL=${encodeURIComponent(
            "/dashboard/admin/categories"
          )}`
        );
      }
    } finally {
      setLoading(false);
      setHasLoaded(true);
    }
  }, [runWithFreshToken, router]);

  // Authentication protection
  useEffect(() => {
    if (isPending || isTokenLoading) return;

    if (!session) {
      router.replace(
        `/sign-in?callbackURL=${encodeURIComponent(
          "/dashboard/admin/categories"
        )}`
      );
      return;
    }

    if (userRole !== "admin") {
      toast.error(
        "Only administrators can manage categories."
      );

      if (userRole === "store_manager") {
        router.replace("/dashboard/store-manager");
      } else if (userRole === "customer") {
        router.replace("/dashboard/customer");
      } else {
        router.replace("/");
      }
    }
  }, [
    isPending,
    isTokenLoading,
    session,
    userRole,
    router,
  ]);

  // Initial category loading
  useEffect(() => {
    if (
      isPending ||
      isTokenLoading ||
      !session ||
      userRole !== "admin" ||
      hasLoaded
    ) {
      return;
    }

    const timer = window.setTimeout(() => {
      void loadCategories();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [
    isPending,
    isTokenLoading,
    session,
    userRole,
    hasLoaded,
    loadCategories,
  ]);

  // Search filter
  const filteredCategories = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return categories;

    return categories.filter(
      (category) =>
        category.name.toLowerCase().includes(query) ||
        category.slug.toLowerCase().includes(query)
    );
  }, [categories, search]);

  // Statistics
  const activeCount = categories.filter(
    (item) => item.isActive
  ).length;

  const inactiveCount = categories.length - activeCount;

  // Open create dialog
  const openCreateDialog = () => {
    setEditingCategory(null);
    setForm(emptyForm);
    setDialogOpen(true);
  };

  // Open edit dialog
  const openEditDialog = (category: Category) => {
    setEditingCategory(category);

    setForm({
      name: category.name,
      slug: category.slug,
      description: category.description,
      image: category.image,
      parentCategoryId: category.parentCategoryId,
      sortOrder: category.sortOrder,
    });

    setDialogOpen(true);
  };

  // Create or update category
  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    try {
      setSaving(true);

      const isEditing = Boolean(editingCategory);

      const endpoint = isEditing
        ? `/api/categories/${editingCategory!._id}`
        : "/api/categories";

      await runWithFreshToken(endpoint, {
        method: isEditing ? "PATCH" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      toast.success(
        isEditing
          ? "Category updated successfully."
          : "Category created successfully."
      );

      setDialogOpen(false);
      setEditingCategory(null);
      setForm(emptyForm);

      await loadCategories();
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  };

  // Activate or deactivate category
  const handleToggleStatus = async (category: Category) => {
    const action = category.isActive
      ? "deactivate"
      : "activate";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} "${category.name}"?`
    );

    if (!confirmed) return;

    try {
      setActionId(category._id);

      const endpoint = `/api/categories/${category._id}/${action}`;

      await runWithFreshToken(endpoint, {
        method: "PATCH",
      });

      toast.success(
        category.isActive
          ? "Category deactivated successfully."
          : "Category activated successfully."
      );

      await loadCategories();
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : `Failed to ${action} category.`
      );
    } finally {
      setActionId(null);
    }
  };

  // Loading screen
  if (isPending || isTokenLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
      </div>
    );
  }

  // Access protection
  if (!session || userRole !== "admin") {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4 sm:p-6 lg:p-8">

      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Category Management
          </h1>

          <p className="mt-1 text-sm text-muted-foreground">
            Create, edit and manage your grocery categories.
          </p>
        </div>

        <Button
          onClick={openCreateDialog}
          className="bg-emerald-600 hover:bg-emerald-700"
        >
          <Plus className="mr-2 h-4 w-4" />
          Add Category
        </Button>
      </div>

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-3">

        <Card>
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-sm text-muted-foreground">
                Total Categories
              </p>

              <p className="mt-2 text-2xl font-bold">
                {categories.length}
              </p>
            </div>

            <FolderOpen className="h-8 w-8 text-emerald-600" />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <p className="text-sm text-muted-foreground">
              Active Categories
            </p>

            <p className="mt-2 text-2xl font-bold text-emerald-600">
              {activeCount}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <p className="text-sm text-muted-foreground">
              Inactive Categories
            </p>

            <p className="mt-2 text-2xl font-bold text-orange-600">
              {inactiveCount}
            </p>
          </CardContent>
        </Card>

      </div>

      {/* Categories Table */}
      <Card>
        <CardHeader>
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

            <div>
              <CardTitle>All Categories</CardTitle>

              <CardDescription>
                Manage categories available in GreenBasket.
              </CardDescription>
            </div>

            <div className="relative w-full sm:max-w-xs">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

              <Input
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder="Search categories..."
                className="pl-9"
              />
            </div>

          </div>
        </CardHeader>

        <CardContent>
          {loading ? (
            <div className="flex justify-center py-10">
              <Loader2 className="h-6 w-6 animate-spin text-emerald-600" />
            </div>
          ) : filteredCategories.length === 0 ? (
            <div className="py-12 text-center">
              <FolderOpen className="mx-auto h-10 w-10 text-muted-foreground" />

              <p className="mt-3 font-medium">
                No categories found
              </p>

              <p className="mt-1 text-sm text-muted-foreground">
                Try another search or create a new category.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-187.5 text-sm">

                <thead>
                  <tr className="border-b text-left text-muted-foreground">
                    <th className="px-3 py-3">Category</th>
                    <th className="px-3 py-3">Slug</th>
                    <th className="px-3 py-3">Sort Order</th>
                    <th className="px-3 py-3">Status</th>
                    <th className="px-3 py-3 text-right">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {filteredCategories.map((category) => (
                    <tr
                      key={category._id}
                      className="border-b last:border-0"
                    >
                      <td className="px-3 py-4">
                        <div className="flex items-center gap-3">

                          <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-muted">
                            {category.image ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={category.image}
                                alt={category.name}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <ImageIcon className="h-5 w-5" />
                            )}
                          </div>

                          <div>
                            <p className="font-semibold">
                              {category.name}
                            </p>

                            <p className="max-w-55 truncate text-xs text-muted-foreground">
                              {category.description}
                            </p>
                          </div>

                        </div>
                      </td>

                      <td className="px-3 py-4 text-muted-foreground">
                        {category.slug}
                      </td>

                      <td className="px-3 py-4">
                        {category.sortOrder}
                      </td>

                      <td className="px-3 py-4">
                        <Badge
                          variant={
                            category.isActive
                              ? "default"
                              : "secondary"
                          }
                          className={
                            category.isActive
                              ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-100"
                              : ""
                          }
                        >
                          {category.isActive
                            ? "Active"
                            : "Inactive"}
                        </Badge>
                      </td>

                      <td className="px-3 py-4">
                        <div className="flex justify-end gap-2">

                          <Button
                            size="icon"
                            variant="outline"
                            onClick={() =>
                              openEditDialog(category)
                            }
                            title="Edit category"
                            disabled={
                              actionId === category._id
                            }
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>

                          <Button
                            size="icon"
                            variant="outline"
                            onClick={() =>
                              handleToggleStatus(category)
                            }
                            title={
                              category.isActive
                                ? "Deactivate"
                                : "Activate"
                            }
                            disabled={
                              actionId === category._id || saving
                            }
                          >
                            {actionId === category._id ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Power className="h-4 w-4" />
                            )}
                          </Button>

                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>

              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Create / Edit Dialog */}
      <Dialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">

          <DialogHeader>
            <DialogTitle>
              {editingCategory
                ? "Edit Category"
                : "Create New Category"}
            </DialogTitle>

            <DialogDescription>
              Enter the category information below.
            </DialogDescription>
          </DialogHeader>

          <form
            onSubmit={handleSubmit}
            className="space-y-4"
          >

            <div className="space-y-2">
              <label className="text-sm font-medium">
                Category Name
              </label>

              <Input
                required
                value={form.name}
                onChange={(event) =>
                  setForm({
                    ...form,
                    name: event.target.value,
                  })
                }
                placeholder="e.g. Fresh Fruits"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">
                Slug
              </label>

              <Input
                required
                value={form.slug}
                onChange={(event) =>
                  setForm({
                    ...form,
                    slug: event.target.value,
                  })
                }
                placeholder="e.g. fresh-fruits"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">
                Description
              </label>

              <Textarea
                required
                value={form.description}
                onChange={(event) =>
                  setForm({
                    ...form,
                    description: event.target.value,
                  })
                }
                placeholder="Describe this category..."
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">
                Image URL
              </label>

              <Input
                required
                type="url"
                value={form.image}
                onChange={(event) =>
                  setForm({
                    ...form,
                    image: event.target.value,
                  })
                }
                placeholder="https://example.com/category.jpg"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">
                Sort Order
              </label>

              <Input
                type="number"
                min={0}
                value={form.sortOrder ?? 0}
                onChange={(event) =>
                  setForm({
                    ...form,
                    sortOrder: Number(event.target.value),
                  })
                }
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
                disabled={saving}
              >
                Cancel
              </Button>

              <Button
                type="submit"
                disabled={saving}
                className="bg-emerald-600 hover:bg-emerald-700"
              >
                {saving && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}

                {editingCategory
                  ? "Save Changes"
                  : "Create Category"}
              </Button>
            </DialogFooter>

          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

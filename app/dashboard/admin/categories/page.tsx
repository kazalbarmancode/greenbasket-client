
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { authClient } from "@/lib/auth-client";

import {
  getAllCategories,
  createCategory,
  updateCategory,
  deactivateCategory,
  activateCategory,
  type Category,
  type CategoryInput,
} from "@/lib/category-api";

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

export default function AdminCategoriesPage() {
  const { data: session, isPending } = authClient.useSession();

  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] =
    useState<Category | null>(null);
  const [form, setForm] = useState<CategoryInput>(emptyForm);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const userRole = (
    session?.user as { role?: string } | undefined
  )?.role;

  const loadCategories = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getAllCategories();
      setCategories(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load categories."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isPending || userRole !== "admin") return;

    let cancelled = false;

    const fetchCategories = async () => {
      try {
        const data = await getAllCategories();

        if (!cancelled) {
          setCategories(data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Failed to load categories."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void fetchCategories();

    return () => {
      cancelled = true;
    };
  }, [isPending, userRole]);

  const filteredCategories = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return categories;

    return categories.filter(
      (category) =>
        category.name.toLowerCase().includes(query) ||
        category.slug.toLowerCase().includes(query)
    );
  }, [categories, search]);

  const activeCount = categories.filter(
    (item) => item.isActive
  ).length;

  const inactiveCount = categories.length - activeCount;

  const openCreateDialog = () => {
    setEditingCategory(null);
    setForm(emptyForm);
    setError("");
    setSuccess("");
    setDialogOpen(true);
  };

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

    setError("");
    setSuccess("");
    setDialogOpen(true);
  };

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      if (editingCategory) {
        await updateCategory(editingCategory._id, form);
        setSuccess("Category updated successfully.");
      } else {
        await createCategory(form);
        setSuccess("Category created successfully.");
      }

      setDialogOpen(false);
      await loadCategories();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  };

  // Activate or deactivate category
  const handleDeactivate = async (category: Category) => {
    const action = category.isActive
      ? "deactivate"
      : "activate";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} "${category.name}"?`
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      if (category.isActive) {
        await deactivateCategory(category._id);
        setSuccess("Category deactivated successfully.");
      } else {
        await activateCategory(category._id);
        setSuccess("Category activated successfully.");
      }

      await loadCategories();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : `Failed to ${action} category.`
      );
    }
  };

  if (isPending) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
      </div>
    );
  }

  if (!session || userRole !== "admin") {
    return (
      <div className="p-6">
        <Card>
          <CardContent className="py-10 text-center">
            <h2 className="text-xl font-semibold">
              Access Denied
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Only administrators can manage categories.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4 sm:p-6 lg:p-8">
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

      {error && !dialogOpen && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
          {success}
        </div>
      )}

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
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>

                          <Button
                            size="icon"
                            variant="outline"
                            onClick={() =>
                              handleDeactivate(category)
                            }
                            title={
                              category.isActive
                                ? "Deactivate"
                                : "Activate"
                            }
                          >
                            <Power className="h-4 w-4" />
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
            {error && (
              <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                {error}
              </div>
            )}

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

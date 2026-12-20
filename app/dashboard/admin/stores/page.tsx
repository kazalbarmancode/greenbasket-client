"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { authClient } from "@/lib/auth-client"

import {
  getAllStores,
  createStore,
  updateStore,
  deactivateStore,
  type Store,
  type StoreInput,
  activateStore,
} from "@/lib/store-api"

import {
  Plus,
  Search,
  Pencil,
  Power,
  Store as StoreIcon,
  Loader2,
  ImageIcon,
  MapPin,
  Phone,
} from "lucide-react"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"

const emptyForm: StoreInput = {
  name: "",
  slug: "",
  description: "",
  logo: "",
  banner: "",
  managerId: null,
  address: {
    street: "",
    city: "",
    postalCode: "",
    country: "Bangladesh",
  },
  phone: "",
  email: "",
}

export default function AdminStoresPage() {
  const { data: session, isPending } = authClient.useSession()

  const [stores, setStores] = useState<Store[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [search, setSearch] = useState("")
  const [dialogOpen, setDialogOpen] = useState(false)

  const [editingStore, setEditingStore] = useState<Store | null>(null)
  const [form, setForm] = useState<StoreInput>(emptyForm)

  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")

  const userRole = (session?.user as { role?: string } | undefined)?.role

  const loadStores = useCallback(async () => {
    try {
      setLoading(true)
      setError("")

      const data = await getAllStores()
      setStores(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load stores.")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (isPending || userRole !== "admin") return

    let cancelled = false

    const fetchStores = async () => {
      try {
        const data = await getAllStores()

        if (!cancelled) {
          setStores(data)
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Failed to load stores."
          )
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    void fetchStores()

    return () => {
      cancelled = true
    }
  }, [isPending, userRole])

  const filteredStores = useMemo(() => {
    const query = search.trim().toLowerCase()

    if (!query) return stores

    return stores.filter(
      (store) =>
        store.name.toLowerCase().includes(query) ||
        store.slug.toLowerCase().includes(query) ||
        store.address.city.toLowerCase().includes(query)
    )
  }, [stores, search])

  const activeCount = stores.filter((store) => store.isActive).length

  const inactiveCount = stores.length - activeCount

  const openCreateDialog = () => {
    setEditingStore(null)
    setForm(emptyForm)
    setError("")
    setSuccess("")
    setDialogOpen(true)
  }

  const openEditDialog = (store: Store) => {
    setEditingStore(store)

    setForm({
      name: store.name,
      slug: store.slug,
      description: store.description,
      logo: store.logo ?? "",
      banner: store.banner ?? "",
      managerId: store.managerId,
      address: {
        street: store.address.street,
        city: store.address.city,
        postalCode: store.address.postalCode ?? "",
        country: store.address.country,
      },
      phone: store.phone,
      email: store.email ?? "",
    })

    setError("")
    setSuccess("")
    setDialogOpen(true)
  }

  const handleNameChange = (value: string) => {
    const slug = value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")

    setForm((previous) => ({
      ...previous,
      name: value,
      ...(editingStore ? {} : { slug }),
    }))
  }
  const handleActivate = async (store: Store) => {
    if (store.isActive) return

    try {
      setError("")
      setSuccess("")

      await activateStore(store._id)

      setSuccess("Store activated successfully.")
      await loadStores()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to activate store.")
    }
  }
  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    try {
      setSaving(true)
      setError("")
      setSuccess("")

      const payload: StoreInput = {
        ...form,
        name: form.name.trim(),
        slug: form.slug.trim().toLowerCase(),
        description: form.description.trim(),
        logo: form.logo?.trim() || undefined,
        banner: form.banner?.trim() || undefined,
        phone: form.phone.trim(),
        email: form.email?.trim() || undefined,
        managerId: form.managerId?.trim() || null,
        address: {
          street: form.address.street.trim(),
          city: form.address.city.trim(),
          postalCode: form.address.postalCode?.trim() || undefined,
          country: form.address.country.trim(),
        },
      }

      if (editingStore) {
        await updateStore(editingStore._id, payload)
        setSuccess("Store updated successfully.")
      } else {
        await createStore(payload)
        setSuccess("Store created successfully.")
      }

      setDialogOpen(false)
      await loadStores()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.")
    } finally {
      setSaving(false)
    }
  }

  const handleDeactivate = async (store: Store) => {
    if (!store.isActive) return

    const confirmed = window.confirm(
      `Are you sure you want to deactivate "${store.name}"?`
    )

    if (!confirmed) return

    try {
      setError("")
      setSuccess("")

      await deactivateStore(store._id)

      setSuccess("Store deactivated successfully.")
      await loadStores()
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to deactivate store."
      )
    }
  }

  if (isPending) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
      </div>
    )
  }

  if (!session || userRole !== "admin") {
    return (
      <div className="p-6">
        <Card>
          <CardContent className="py-10 text-center">
            <h2 className="text-xl font-semibold">Access Denied</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Only administrators can manage stores.
            </p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6 p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Store Management
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Create, edit and manage grocery stores.
          </p>
        </div>

        <Button
          onClick={openCreateDialog}
          className="bg-emerald-600 hover:bg-emerald-700"
        >
          <Plus className="mr-2 h-4 w-4" />
          Add Store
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

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-sm text-muted-foreground">Total Stores</p>
              <p className="mt-2 text-2xl font-bold">{stores.length}</p>
            </div>
            <StoreIcon className="h-8 w-8 text-emerald-600" />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <p className="text-sm text-muted-foreground">Active Stores</p>
            <p className="mt-2 text-2xl font-bold text-emerald-600">
              {activeCount}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <p className="text-sm text-muted-foreground">Inactive Stores</p>
            <p className="mt-2 text-2xl font-bold text-orange-600">
              {inactiveCount}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Store Table */}
      <Card>
        <CardHeader>
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <CardTitle>All Stores</CardTitle>
              <CardDescription>
                Manage stores available in GreenBasket.
              </CardDescription>
            </div>

            <div className="relative w-full sm:max-w-xs">
              <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

              <Input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search stores..."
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
          ) : filteredStores.length === 0 ? (
            <div className="py-12 text-center">
              <StoreIcon className="mx-auto h-10 w-10 text-muted-foreground" />
              <p className="mt-3 font-medium">No stores found</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Try another search or create a new store.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-212.5 text-sm">
                <thead>
                  <tr className="border-b text-left text-muted-foreground">
                    <th className="px-3 py-3">Store</th>
                    <th className="px-3 py-3">Location</th>
                    <th className="px-3 py-3">Phone</th>
                    <th className="px-3 py-3">Status</th>
                    <th className="px-3 py-3 text-right">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredStores.map((store) => (
                    <tr key={store._id} className="border-b last:border-0">
                      <td className="px-3 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-muted">
                            {store.logo ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={store.logo}
                                alt={store.name}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <ImageIcon className="h-5 w-5" />
                            )}
                          </div>

                          <div>
                            <p className="font-semibold">{store.name}</p>
                            <p className="max-w-48 truncate text-xs text-muted-foreground">
                              {store.slug}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-3 py-4">
                        <div className="flex items-center gap-1.5">
                          <MapPin className="h-4 w-4 text-muted-foreground" />
                          {store.address.city}
                        </div>
                      </td>

                      <td className="px-3 py-4">
                        <div className="flex items-center gap-1.5">
                          <Phone className="h-4 w-4 text-muted-foreground" />
                          {store.phone}
                        </div>
                      </td>

                      <td className="px-3 py-4">
                        <Badge
                          variant={store.isActive ? "default" : "secondary"}
                          className={
                            store.isActive
                              ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-100"
                              : ""
                          }
                        >
                          {store.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </td>

                      <td className="px-3 py-4">
                        <div className="flex justify-end gap-2">
                          <Button
                            size="icon"
                            variant="outline"
                            onClick={() => openEditDialog(store)}
                            title="Edit store"
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>

                          <Button
                            size="icon"
                            variant="outline"
                            onClick={() =>
                              store.isActive
                                ? handleDeactivate(store)
                                : handleActivate(store)
                            }
                            title={
                              store.isActive
                                ? "Deactivate store"
                                : "Activate store"
                            }
                            className={
                              store.isActive
                                ? "text-red-600 hover:bg-red-50 hover:text-red-700"
                                : "text-emerald-600 hover:bg-emerald-50 hover:text-emerald-700"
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

      {/* Create / Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editingStore ? "Edit Store" : "Create New Store"}
            </DialogTitle>
            <DialogDescription>
              Enter the store information below.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <div className="space-y-2">
              <label className="text-sm font-medium">Store Name</label>
              <Input
                required
                value={form.name}
                onChange={(event) => handleNameChange(event.target.value)}
                placeholder="e.g. Green Fresh Market"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Slug</label>
              <Input
                required
                value={form.slug}
                onChange={(event) =>
                  setForm({
                    ...form,
                    slug: event.target.value,
                  })
                }
                placeholder="green-fresh-market"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Description</label>
              <Textarea
                required
                value={form.description}
                onChange={(event) =>
                  setForm({
                    ...form,
                    description: event.target.value,
                  })
                }
                placeholder="Describe this store..."
                rows={3}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm font-medium">Logo URL</label>
                <Input
                  type="url"
                  value={form.logo ?? ""}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      logo: event.target.value,
                    })
                  }
                  placeholder="https://example.com/logo.jpg"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Banner URL</label>
                <Input
                  type="url"
                  value={form.banner ?? ""}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      banner: event.target.value,
                    })
                  }
                  placeholder="https://example.com/banner.jpg"
                />
              </div>
            </div>

            <div className="border-t pt-4">
              <h3 className="mb-3 font-semibold">Store Address</h3>

              <div className="space-y-3">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Street Address</label>
                  <Input
                    required
                    value={form.address.street}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        address: {
                          ...form.address,
                          street: event.target.value,
                        },
                      })
                    }
                    placeholder="House, Road, Area"
                  />
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">City</label>
                    <Input
                      required
                      value={form.address.city}
                      onChange={(event) =>
                        setForm({
                          ...form,
                          address: {
                            ...form.address,
                            city: event.target.value,
                          },
                        })
                      }
                      placeholder="Dhaka"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium">Postal Code</label>
                    <Input
                      value={form.address.postalCode ?? ""}
                      onChange={(event) =>
                        setForm({
                          ...form,
                          address: {
                            ...form.address,
                            postalCode: event.target.value,
                          },
                        })
                      }
                      placeholder="1200"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Country</label>
                  <Input
                    required
                    value={form.address.country}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        address: {
                          ...form.address,
                          country: event.target.value,
                        },
                      })
                    }
                  />
                </div>
              </div>
            </div>

            <div className="border-t pt-4">
              <h3 className="mb-3 font-semibold">Contact Information</h3>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Phone Number</label>
                  <Input
                    required
                    type="tel"
                    value={form.phone}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        phone: event.target.value,
                      })
                    }
                    placeholder="+8801XXXXXXXXX"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Email Address</label>
                  <Input
                    type="email"
                    value={form.email ?? ""}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        email: event.target.value,
                      })
                    }
                    placeholder="store@example.com"
                  />
                </div>
              </div>

              <div className="mt-3 space-y-2">
                <label className="text-sm font-medium">
                  Store Manager ID (Optional)
                </label>
                <Input
                  value={form.managerId ?? ""}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      managerId: event.target.value || null,
                    })
                  }
                  placeholder="Better Auth user ID"
                />
                <p className="text-xs text-muted-foreground">
                  Leave empty if no manager is assigned.
                </p>
              </div>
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
                {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {editingStore ? "Save Changes" : "Create Store"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}

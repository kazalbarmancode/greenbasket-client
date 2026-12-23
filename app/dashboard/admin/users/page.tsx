
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  Users,
  ShieldCheck,
  ShieldBan,
  RefreshCw,
  Loader2,
  AlertCircle,
  UserRound,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Copy,
  Check,
} from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL;
const ITEMS_PER_PAGE = 8;

type UserRole = "customer" | "admin" | "store_manager";

interface User {
  _id: string;
  name?: string;
  email?: string;
  image?: string;
  role?: UserRole;
  isBlocked?: boolean;
  createdAt?: string;
}

interface UsersResponse {
  success: boolean;
  message?: string;
  total?: number;
  users: User[];
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [updatingId, setUpdatingId] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [copiedUserId, setCopiedUserId] = useState("");

  // Fetch Users
  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      if (!API_URL) {
        throw new Error("API URL is not configured.");
      }

      const response = await fetch(`${API_URL}/api/users`, {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      });

      const result: UsersResponse = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to load users.");
      }

      setUsers(result.users || []);
      setCurrentPage(1);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial Fetch
  useEffect(() => {
    let cancelled = false;

    const loadUsers = async () => {
      try {
        if (!API_URL) {
          throw new Error("API URL is not configured.");
        }

        const response = await fetch(`${API_URL}/api/users`, {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        });

        const result: UsersResponse = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Failed to load users.");
        }

        if (!cancelled) {
          setUsers(result.users || []);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Something went wrong."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void loadUsers();

    return () => {
      cancelled = true;
    };
  }, []);

  // Copy User ID
  const handleCopyUserId = async (userId: string) => {
    try {
      await navigator.clipboard.writeText(userId);

      setCopiedUserId(userId);

      window.setTimeout(() => {
        setCopiedUserId((current) =>
          current === userId ? "" : current
        );
      }, 2000);
    } catch {
      setError("Failed to copy User ID.");
    }
  };

  // Search and Role Filter
  const filteredUsers = useMemo(() => {
    const searchValue = search.trim().toLowerCase();

    return users.filter((user) => {
      const matchesSearch =
        (user.name || "").toLowerCase().includes(searchValue) ||
        (user.email || "").toLowerCase().includes(searchValue) ||
        user._id.toLowerCase().includes(searchValue);

      const matchesRole =
        roleFilter === "all" || user.role === roleFilter;

      return matchesSearch && matchesRole;
    });
  }, [users, search, roleFilter]);

  // Pagination
  const totalPages = Math.ceil(
    filteredUsers.length / ITEMS_PER_PAGE
  );

  const safeCurrentPage = Math.min(
    currentPage,
    Math.max(totalPages, 1)
  );

  const paginatedUsers = useMemo(() => {
    const startIndex =
      (safeCurrentPage - 1) * ITEMS_PER_PAGE;

    return filteredUsers.slice(
      startIndex,
      startIndex + ITEMS_PER_PAGE
    );
  }, [filteredUsers, safeCurrentPage]);

  const startItem =
    filteredUsers.length === 0
      ? 0
      : (safeCurrentPage - 1) * ITEMS_PER_PAGE + 1;

  const endItem = Math.min(
    safeCurrentPage * ITEMS_PER_PAGE,
    filteredUsers.length
  );

  // Change User Role
  const handleRoleChange = async (
    userId: string,
    role: UserRole
  ) => {
    try {
      setUpdatingId(userId);
      setError("");

      if (!API_URL) {
        throw new Error("API URL is not configured.");
      }

      const response = await fetch(
        `${API_URL}/api/users/${userId}/role`,
        {
          method: "PATCH",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ role }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to update role.");
      }

      setUsers((current) =>
        current.map((user) =>
          user._id === userId ? { ...user, role } : user
        )
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update role."
      );
    } finally {
      setUpdatingId("");
    }
  };

  // Block / Unblock User
  const handleBlockToggle = async (user: User) => {
    const nextBlockedStatus = !user.isBlocked;

    try {
      setUpdatingId(user._id);
      setError("");

      if (!API_URL) {
        throw new Error("API URL is not configured.");
      }

      const response = await fetch(
        `${API_URL}/api/users/${user._id}/block`,
        {
          method: "PATCH",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            isBlocked: nextBlockedStatus,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to update account.");
      }

      setUsers((current) =>
        current.map((item) =>
          item._id === user._id
            ? { ...item, isBlocked: nextBlockedStatus }
            : item
        )
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update account."
      );
    } finally {
      setUpdatingId("");
    }
  };

  // Delete User
  const handleDeleteUser = async (user: User) => {
    const confirmed = window.confirm(
      `Are you sure you want to permanently delete ${
        user.name || user.email || "this user"
      }?\n\nThis action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      setUpdatingId(user._id);
      setError("");

      if (!API_URL) {
        throw new Error("API URL is not configured.");
      }

      const response = await fetch(
        `${API_URL}/api/users/${user._id}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to delete user.");
      }

      setUsers((current) =>
        current.filter((item) => item._id !== user._id)
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to delete user."
      );
    } finally {
      setUpdatingId("");
    }
  };

  // Statistics
  const totalUsers = users.length;
  const activeUsers = users.filter((user) => !user.isBlocked).length;
  const blockedUsers = users.filter((user) => user.isBlocked).length;

  return (
    <main className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-6">

        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
              User Management
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Manage registered users, roles and account status.
            </p>
          </div>

          <button
            type="button"
            onClick={() => void fetchUsers()}
            disabled={loading || !!updatingId}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Total Users</p>
                <h2 className="mt-2 text-3xl font-bold text-slate-900">
                  {totalUsers}
                </h2>
              </div>
              <div className="rounded-lg bg-blue-50 p-3 text-blue-600">
                <Users size={24} />
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Active Users</p>
                <h2 className="mt-2 text-3xl font-bold text-green-600">
                  {activeUsers}
                </h2>
              </div>
              <div className="rounded-lg bg-green-50 p-3 text-green-600">
                <ShieldCheck size={24} />
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Blocked Users</p>
                <h2 className="mt-2 text-3xl font-bold text-red-600">
                  {blockedUsers}
                </h2>
              </div>
              <div className="rounded-lg bg-red-50 p-3 text-red-600">
                <ShieldBan size={24} />
              </div>
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={20} className="shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {/* Search and Filter */}
        <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute top-1/2 left-3 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              placeholder="Search by name, email or User ID..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100"
            />
          </div>

          <select
            value={roleFilter}
            onChange={(e) => {
              setRoleFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-green-500"
          >
            <option value="all">All Roles</option>
            <option value="customer">Customer</option>
            <option value="store_manager">Store Manager</option>
            <option value="admin">Admin</option>
          </select>
        </div>

        {/* Users Table */}
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-5 py-4">
            <h2 className="font-semibold text-slate-900">
              Registered Users
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Showing {startItem} to {endItem} of {filteredUsers.length} users
              {filteredUsers.length !== totalUsers &&
                ` (${filteredUsers.length} filtered)`}
            </p>
          </div>

          {loading ? (
            <div className="flex min-h-64 items-center justify-center gap-3 text-slate-500">
              <Loader2 className="animate-spin" size={22} />
              Loading users...
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="flex min-h-64 flex-col items-center justify-center px-4 text-center">
              <UserRound size={40} className="text-slate-300" />
              <h3 className="mt-3 font-semibold text-slate-700">
                No users found
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Try changing your search or filter.
              </p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-262.5 text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-5 py-4 font-semibold">User</th>
                      <th className="px-5 py-4 font-semibold">User ID</th>
                      <th className="px-5 py-4 font-semibold">Role</th>
                      <th className="px-5 py-4 font-semibold">Status</th>
                      <th className="px-5 py-4 font-semibold">Joined</th>
                      <th className="px-5 py-4 font-semibold">Actions</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {paginatedUsers.map((user) => (
                      <tr key={user._id} className="hover:bg-slate-50">

                        {/* User Info */}
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            {user.image ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={user.image}
                                alt={user.name || "User"}
                                className="h-10 w-10 rounded-full object-cover"
                              />
                            ) : (
                              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100 font-semibold text-green-700">
                                {(user.name || "U")
                                  .charAt(0)
                                  .toUpperCase()}
                              </div>
                            )}

                            <div>
                              <p className="font-semibold text-slate-800">
                                {user.name || "Unnamed User"}
                              </p>
                              <p className="text-xs text-slate-500">
                                {user.email || "No email"}
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* User ID with Copy */}
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2">
                            <span
                              title={user._id}
                              className="max-w-36 truncate font-mono text-xs text-slate-600"
                            >
                              {user._id}
                            </span>

                            <button
                              type="button"
                              onClick={() =>
                                void handleCopyUserId(user._id)
                              }
                              title="Copy User ID"
                              aria-label="Copy User ID"
                              className="rounded-md border border-slate-200 p-1.5 text-slate-500 transition hover:border-green-300 hover:bg-green-50 hover:text-green-600"
                            >
                              {copiedUserId === user._id ? (
                                <Check
                                  size={14}
                                  className="text-green-600"
                                />
                              ) : (
                                <Copy size={14} />
                              )}
                            </button>
                          </div>
                        </td>

                        {/* Role */}
                        <td className="px-5 py-4">
                          <select
                            value={user.role || "customer"}
                            disabled={
                              updatingId === user._id ||
                              user.role === "admin"
                            }
                            onChange={(e) =>
                              void handleRoleChange(
                                user._id,
                                e.target.value as UserRole
                              )
                            }
                            className="rounded-md border border-slate-200 bg-white px-2 py-2 text-xs font-medium text-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            <option value="customer">Customer</option>
                            <option value="store_manager">Store Manager</option>
                            <option value="admin">Admin</option>
                          </select>
                        </td>

                        {/* Status */}
                        <td className="px-5 py-4">
                          {user.isBlocked ? (
                            <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-700">
                              Blocked
                            </span>
                          ) : (
                            <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                              Active
                            </span>
                          )}
                        </td>

                        {/* Joined Date */}
                        <td className="px-5 py-4 text-slate-500">
                          {user.createdAt
                            ? new Date(user.createdAt).toLocaleDateString()
                            : "N/A"}
                        </td>

                        {/* Actions */}
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => void handleBlockToggle(user)}
                              disabled={
                                !!updatingId ||
                                user.role === "admin"
                              }
                              className={`rounded-lg px-3 py-2 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                                user.isBlocked
                                  ? "bg-green-50 text-green-700 hover:bg-green-100"
                                  : "bg-red-50 text-red-700 hover:bg-red-100"
                              }`}
                            >
                              {updatingId === user._id ? (
                                <Loader2
                                  size={15}
                                  className="animate-spin"
                                />
                              ) : user.isBlocked ? (
                                "Unblock"
                              ) : (
                                "Block"
                              )}
                            </button>

                            <button
                              type="button"
                              onClick={() => void handleDeleteUser(user)}
                              disabled={
                                !!updatingId ||
                                user.role === "admin"
                              }
                              title="Delete User"
                              className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {updatingId === user._id ? (
                                <Loader2
                                  size={15}
                                  className="animate-spin"
                                />
                              ) : (
                                <Trash2 size={15} />
                              )}
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              <div className="flex flex-col gap-3 border-t border-slate-200 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-slate-500">
                  Showing{" "}
                  <span className="font-semibold text-slate-800">
                    {startItem}
                  </span>{" "}
                  to{" "}
                  <span className="font-semibold text-slate-800">
                    {endItem}
                  </span>{" "}
                  of{" "}
                  <span className="font-semibold text-slate-800">
                    {filteredUsers.length}
                  </span>{" "}
                  users
                </p>

                <div className="flex flex-wrap items-center gap-1">
                  <button
                    type="button"
                    onClick={() =>
                      setCurrentPage((page) => Math.max(1, page - 1))
                    }
                    disabled={safeCurrentPage <= 1}
                    className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 px-3 text-sm hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronLeft size={16} />
                    Previous
                  </button>

                  {Array.from(
                    { length: totalPages },
                    (_, index) => index + 1
                  ).map((page) => (
                    <button
                      key={page}
                      type="button"
                      onClick={() => setCurrentPage(page)}
                      className={`h-9 min-w-9 rounded-lg border px-3 text-sm ${
                        safeCurrentPage === page
                          ? "border-green-600 bg-green-600 text-white"
                          : "border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      {page}
                    </button>
                  ))}

                  <button
                    type="button"
                    onClick={() =>
                      setCurrentPage((page) =>
                        Math.min(totalPages, page + 1)
                      )
                    }
                    disabled={
                      safeCurrentPage >= totalPages ||
                      totalPages === 0
                    }
                    className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 px-3 text-sm hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </main>
  );
}

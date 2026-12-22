
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  Search,
  RefreshCw,
  Loader2,
  Store,
  User,
  Mail,
  Phone,
  MapPin,
  CalendarDays,
  CheckCircle2,
  XCircle,
  Clock,
  Eye,
  X,
  AlertCircle,
  ShieldCheck,
} from "lucide-react";
import toast from "react-hot-toast";

import { authClient } from "@/lib/auth-client";
import { useJwt } from "@/providers/JwtProvider";
import { apiFetch } from "@/lib/api-fetch";

type ApplicationStatus = "pending" | "approved" | "rejected";

type ApplicationFilter = "all" | ApplicationStatus;

interface StoreManagerApplication {
  _id: string;
  applicantId: string;
  applicantName: string;
  applicantEmail: string;
  storeName: string;
  storeSlug: string;
  storeDescription: string;
  logo?: string;
  banner?: string;
  address: {
    street: string;
    city: string;
    country: string;
    postalCode?: string;
  };
  phone: string;
  email?: string;
  status: ApplicationStatus;
  rejectionReason?: string;
  reviewedBy?: string;
  reviewedAt?: string;
  createdAt: string;
  updatedAt: string;
}

const API_ENDPOINT = "/api/store-manager-applications";

export default function AdminStoreManagersPage() {
  const router = useRouter();

  const { data: session, isPending } = authClient.useSession();

  const {
    accessToken,
    isTokenLoading,
    refreshAccessToken,
  } = useJwt();

  const [applications, setApplications] = useState<
    StoreManagerApplication[]
  >([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<ApplicationFilter>("all");

  const [selectedApplication, setSelectedApplication] =
    useState<StoreManagerApplication | null>(null);

  const [rejectionApplication, setRejectionApplication] =
    useState<StoreManagerApplication | null>(null);

  const [rejectionReason, setRejectionReason] = useState("");

  const [actionLoading, setActionLoading] = useState(false);
  const [refreshCount, setRefreshCount] = useState(0);

  // Get current user's role safely.
  const userRole = (
    session?.user as { role?: string } | undefined
  )?.role;

  // Authenticated API request with JWT refresh.
  const getAuthenticatedResponse = useCallback(
    async (
      endpoint: string,
      options: RequestInit = {},
    ): Promise<Response> => {
      let token = accessToken;

      if (!token) {
        token = await refreshAccessToken();
      }

      if (!token) {
        throw new Error(
          "Authentication required. Please sign in again.",
        );
      }

      let response = await apiFetch(endpoint, {
        ...options,
        accessToken: token,
      });

      // Retry once if the access token has expired.
      if (response.status === 401) {
        const newToken = await refreshAccessToken();

        if (newToken) {
          response = await apiFetch(endpoint, {
            ...options,
            accessToken: newToken,
          });
        }
      }

      return response;
    },
    [accessToken, refreshAccessToken],
  );

  // Authentication and admin role protection.
  useEffect(() => {
    if (isPending) return;

    if (!session) {
      router.replace(
        `/sign-in?callbackURL=${encodeURIComponent(
          "/dashboard/admin/store-managers",
        )}`,
      );

      return;
    }

    if (userRole && userRole !== "admin") {
      toast.error(
        "You are not authorized to access this page.",
      );

      router.replace("/dashboard");
    }
  }, [isPending, session, userRole, router]);

  // Load all applications.
  useEffect(() => {
    if (
      isPending ||
      !session ||
      userRole !== "admin" ||
      isTokenLoading
    ) {
      return;
    }

    let ignore = false;

    const loadApplications = async () => {
      try {
        const response = await getAuthenticatedResponse(
          `${API_ENDPOINT}/admin/all`,
          {
            method: "GET",
            cache: "no-store",
          },
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.message || "Failed to load applications.",
          );
        }

        const responseData = result.data ?? result;

        const data: StoreManagerApplication[] =
          Array.isArray(responseData)
            ? responseData
            : Array.isArray(responseData.applications)
              ? responseData.applications
              : [];

        if (!ignore) {
          setApplications(data);
        }
      } catch (error) {
        if (!ignore) {
          toast.error(
            error instanceof Error
              ? error.message
              : "Something went wrong.",
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    };

    void loadApplications();

    return () => {
      ignore = true;
    };
  }, [
    isPending,
    session,
    userRole,
    isTokenLoading,
    getAuthenticatedResponse,
    refreshCount,
  ]);

  // Filter applications.
  const filteredApplications = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    return applications.filter((application) => {
      const matchesStatus =
        filter === "all" || application.status === filter;

      const matchesSearch =
        application.storeName?.toLowerCase().includes(searchText) ||
        application.applicantName?.toLowerCase().includes(searchText) ||
        application.applicantEmail?.toLowerCase().includes(searchText);

      return matchesStatus && matchesSearch;
    });
  }, [applications, filter, search]);

  // Application statistics.
  const counts = useMemo(
    () => ({
      all: applications.length,
      pending: applications.filter(
        (item) => item.status === "pending",
      ).length,
      approved: applications.filter(
        (item) => item.status === "approved",
      ).length,
      rejected: applications.filter(
        (item) => item.status === "rejected",
      ).length,
    }),
    [applications],
  );

  // Refresh list.
  const refreshApplications = () => {
    setRefreshing(true);
    setRefreshCount((previous) => previous + 1);
  };

  // Approve or reject application.
  const reviewApplication = async (
    application: StoreManagerApplication,
    status: "approved" | "rejected",
    reason?: string,
  ) => {
    if (actionLoading) return;

    if (status === "approved") {
      const confirmed = window.confirm(
        `Are you sure you want to approve "${application.storeName}"?`,
      );

      if (!confirmed) return;
    }

    setActionLoading(true);

    try {
      const response = await getAuthenticatedResponse(
        `${API_ENDPOINT}/admin/${application._id}/review`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            status,
            ...(status === "rejected"
              ? { rejectionReason: reason }
              : {}),
          }),
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message ||
            `Could not ${status} the application.`,
        );
      }

      toast.success(
        status === "approved"
          ? "Application approved successfully!"
          : "Application rejected successfully!",
      );

      setSelectedApplication(null);
      setRejectionApplication(null);
      setRejectionReason("");

      setRefreshCount((previous) => previous + 1);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Something went wrong.",
      );
    } finally {
      setActionLoading(false);
    }
  };

  // Format date.
  const formatDate = (date?: string) => {
    if (!date) return "N/A";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "N/A";
    }

    return parsedDate.toLocaleDateString("en-BD", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  // Status badge style.
  const statusStyle = (status: ApplicationStatus) => {
    switch (status) {
      case "approved":
        return "bg-green-100 text-green-700";

      case "rejected":
        return "bg-red-100 text-red-700";

      default:
        return "bg-yellow-100 text-yellow-700";
    }
  };

  // Authentication loading.
  if (
    isPending ||
    !session ||
    userRole !== "admin" ||
    isTokenLoading
  ) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4 md:p-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-7 w-7 text-primary" />

            <h1 className="text-2xl font-bold tracking-tight">
              Store Manager Applications
            </h1>
          </div>

          <p className="mt-1 text-sm text-muted-foreground">
            Review and manage store manager applications.
          </p>
        </div>

        <button
          type="button"
          onClick={refreshApplications}
          disabled={refreshing || loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition hover:bg-muted disabled:opacity-50"
        >
          <RefreshCw
            className={`h-4 w-4 ${
              refreshing ? "animate-spin" : ""
            }`}
          />

          Refresh
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          title="Total Applications"
          value={counts.all}
          icon={<Store className="h-5 w-5" />}
          color="bg-blue-100 text-blue-700"
        />

        <StatCard
          title="Pending"
          value={counts.pending}
          icon={<Clock className="h-5 w-5" />}
          color="bg-yellow-100 text-yellow-700"
        />

        <StatCard
          title="Approved"
          value={counts.approved}
          icon={<CheckCircle2 className="h-5 w-5" />}
          color="bg-green-100 text-green-700"
        />

        <StatCard
          title="Rejected"
          value={counts.rejected}
          icon={<XCircle className="h-5 w-5" />}
          color="bg-red-100 text-red-700"
        />
      </div>

      {/* Filters */}
      <div className="rounded-xl border bg-card p-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-sm">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search store or applicant..."
              className="w-full rounded-lg border bg-background py-2 pl-10 pr-4 text-sm outline-none focus:border-primary"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {(
              ["all", "pending", "approved", "rejected"] as const
            ).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setFilter(status)}
                className={`rounded-lg px-3 py-2 text-sm font-medium capitalize transition ${
                  filter === status
                    ? "bg-primary text-primary-foreground"
                    : "border hover:bg-muted"
                }`}
              >
                {status} (
                {status === "all" ? counts.all : counts[status]})
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Application List */}
      <div className="overflow-hidden rounded-xl border bg-card">
        <div className="border-b p-4">
          <h2 className="font-semibold">Application List</h2>

          <p className="text-sm text-muted-foreground">
            {filteredApplications.length} application(s) found.
          </p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="h-7 w-7 animate-spin text-primary" />
          </div>
        ) : filteredApplications.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
            <AlertCircle className="mb-3 h-10 w-10 text-muted-foreground" />

            <h3 className="font-semibold">
              No applications found
            </h3>

            <p className="mt-1 text-sm text-muted-foreground">
              There are no applications matching your search.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-212.5 text-left text-sm">
              <thead className="bg-muted/50 text-muted-foreground">
                <tr>
                  <th className="px-5 py-4 font-medium">Store</th>
                  <th className="px-5 py-4 font-medium">Applicant</th>
                  <th className="px-5 py-4 font-medium">Applied At</th>
                  <th className="px-5 py-4 font-medium">Status</th>
                  <th className="px-5 py-4 text-right font-medium">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y">
                {filteredApplications.map((application) => (
                  <tr
                    key={application._id}
                    className="transition hover:bg-muted/30"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        {application.logo ? (
                          <Image
                            width={40}
                            height={40}
                            src={application.logo}
                            alt={application.storeName}
                            unoptimized
                            className="h-10 w-10 rounded-lg border object-cover"
                          />
                        ) : (
                          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
                            <Store className="h-5 w-5" />
                          </div>
                        )}

                        <div>
                          <p className="font-semibold">
                            {application.storeName}
                          </p>

                          <p className="text-xs text-muted-foreground">
                            {application.storeSlug}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <p className="font-medium">
                        {application.applicantName}
                      </p>

                      <p className="text-xs text-muted-foreground">
                        {application.applicantEmail}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-muted-foreground">
                      {formatDate(application.createdAt)}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusStyle(
                          application.status,
                        )}`}
                      >
                        {application.status}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedApplication(application)
                          }
                          title="View details"
                          className="rounded-lg border p-2 transition hover:bg-muted"
                        >
                          <Eye className="h-4 w-4" />
                        </button>

                        {application.status === "pending" && (
                          <>
                            <button
                              type="button"
                              onClick={() =>
                                void reviewApplication(
                                  application,
                                  "approved",
                                )
                              }
                              disabled={actionLoading}
                              title="Approve"
                              className="rounded-lg bg-green-100 p-2 text-green-700 transition hover:bg-green-200 disabled:opacity-50"
                            >
                              <CheckCircle2 className="h-4 w-4" />
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                setRejectionApplication(application)
                              }
                              disabled={actionLoading}
                              title="Reject"
                              className="rounded-lg bg-red-100 p-2 text-red-700 transition hover:bg-red-200 disabled:opacity-50"
                            >
                              <XCircle className="h-4 w-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Application Details Modal */}
      {selectedApplication && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div className="my-auto max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-background shadow-xl">
            <div className="sticky top-0 flex items-center justify-between border-b bg-background p-5">
              <div>
                <h2 className="text-lg font-bold">
                  Application Details
                </h2>

                <p className="text-sm text-muted-foreground">
                  Review store and applicant information.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedApplication(null)}
                className="rounded-lg p-2 hover:bg-muted"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-6 p-5">
              {selectedApplication.banner && (
                <Image
                  src={selectedApplication.banner}
                  alt={selectedApplication.storeName}
                  width={800}
                  height={400}
                  unoptimized
                  className="h-40 w-full rounded-xl object-cover"
                />
              )}

              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <h3 className="text-xl font-bold">
                    {selectedApplication.storeName}
                  </h3>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusStyle(
                      selectedApplication.status,
                    )}`}
                  >
                    {selectedApplication.status}
                  </span>
                </div>

                <p className="mt-2 text-sm text-muted-foreground">
                  {selectedApplication.storeDescription}
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <DetailItem
                  icon={<User className="h-4 w-4" />}
                  label="Applicant"
                  value={selectedApplication.applicantName}
                />

                <DetailItem
                  icon={<Mail className="h-4 w-4" />}
                  label="Applicant Email"
                  value={selectedApplication.applicantEmail}
                />

                <DetailItem
                  icon={<Phone className="h-4 w-4" />}
                  label="Phone"
                  value={selectedApplication.phone}
                />

                <DetailItem
                  icon={<Mail className="h-4 w-4" />}
                  label="Store Email"
                  value={selectedApplication.email || "Not provided"}
                />

                <DetailItem
                  icon={<MapPin className="h-4 w-4" />}
                  label="Address"
                  value={[
                    selectedApplication.address?.street,
                    selectedApplication.address?.city,
                    selectedApplication.address?.country,
                    selectedApplication.address?.postalCode,
                  ]
                    .filter(Boolean)
                    .join(", ")}
                />

                <DetailItem
                  icon={<CalendarDays className="h-4 w-4" />}
                  label="Applied At"
                  value={formatDate(selectedApplication.createdAt)}
                />
              </div>

              {selectedApplication.rejectionReason && (
                <div className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
                  <p className="font-semibold">
                    Rejection Reason
                  </p>

                  <p className="mt-1">
                    {selectedApplication.rejectionReason}
                  </p>
                </div>
              )}

              {selectedApplication.status === "pending" && (
                <div className="flex flex-col gap-3 border-t pt-5 sm:flex-row">
                  <button
                    type="button"
                    onClick={() =>
                      void reviewApplication(
                        selectedApplication,
                        "approved",
                      )
                    }
                    disabled={actionLoading}
                    className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-green-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-green-700 disabled:opacity-50"
                  >
                    {actionLoading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <CheckCircle2 className="h-4 w-4" />
                    )}

                    Approve Application
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setRejectionApplication(selectedApplication);
                      setSelectedApplication(null);
                    }}
                    disabled={actionLoading}
                    className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-red-200 px-4 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                  >
                    <XCircle className="h-4 w-4" />
                    Reject Application
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Rejection Modal */}
      {rejectionApplication && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-background p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold">
                Reject Application
              </h2>

              <button
                type="button"
                onClick={() => {
                  setRejectionApplication(null);
                  setRejectionReason("");
                }}
                disabled={actionLoading}
                className="rounded-lg p-2 hover:bg-muted"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="mb-4 text-sm text-muted-foreground">
              You are rejecting the application for{" "}
              <strong>{rejectionApplication.storeName}</strong>.
              Please provide a reason.
            </p>

            <textarea
              value={rejectionReason}
              onChange={(event) =>
                setRejectionReason(event.target.value)
              }
              rows={4}
              maxLength={500}
              placeholder="Write the rejection reason..."
              className="w-full resize-none rounded-lg border bg-background p-3 text-sm outline-none focus:border-primary"
            />

            <p className="mt-1 text-right text-xs text-muted-foreground">
              {rejectionReason.length}/500
            </p>

            <div className="mt-5 flex gap-3">
              <button
                type="button"
                onClick={() => {
                  setRejectionApplication(null);
                  setRejectionReason("");
                }}
                disabled={actionLoading}
                className="flex-1 rounded-lg border px-4 py-2.5 text-sm font-medium hover:bg-muted disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={() => {
                  if (!rejectionReason.trim()) {
                    toast.error(
                      "Please provide a rejection reason.",
                    );
                    return;
                  }

                  void reviewApplication(
                    rejectionApplication,
                    "rejected",
                    rejectionReason.trim(),
                  );
                }}
                disabled={
                  actionLoading || !rejectionReason.trim()
                }
                className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
              >
                {actionLoading && (
                  <Loader2 className="h-4 w-4 animate-spin" />
                )}

                Confirm Reject
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Statistics card.
function StatCard({
  title,
  value,
  icon,
  color,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
  color: string;
}) {
  return (
    <div className="rounded-xl border bg-card p-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground">
          {title}
        </p>

        <div className={`rounded-lg p-2 ${color}`}>
          {icon}
        </div>
      </div>

      <p className="mt-3 text-2xl font-bold">{value}</p>
    </div>
  );
}

// Application detail item.
function DetailItem({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 text-muted-foreground">
        {icon}
      </div>

      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">
          {label}
        </p>

        <p className="wrap-break-word text-sm font-medium">
          {value || "N/A"}
        </p>
      </div>
    </div>
  );
}

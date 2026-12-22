"use client"

import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import toast from "react-hot-toast"
import {
  ArrowLeft,
  Store,
  Clock,
  CheckCircle2,
  XCircle,
  Loader2,
  RefreshCw,
  MapPin,
  Phone,
  Mail,
  CalendarDays,
  FileText,
} from "lucide-react"

import { authClient } from "@/lib/auth-client"
import { useJwt } from "@/providers/JwtProvider"
import { apiFetch } from "@/lib/api-fetch"

type ApplicationStatus = "pending" | "approved" | "rejected"

interface StoreManagerApplication {
  _id: string
  storeName: string
  storeSlug: string
  storeDescription: string
  status: ApplicationStatus
  rejectionReason?: string
  phone: string
  email?: string
  address: {
    street: string
    city: string
    country: string
    postalCode?: string
  }
  createdAt: string
  updatedAt: string
  reviewedAt?: string
}

export default function MyStoreManagerApplicationPage() {
  const router = useRouter()

  const { data: session, isPending } = authClient.useSession()

  const { accessToken, isTokenLoading, refreshAccessToken } = useJwt()

  const [applications, setApplications] = useState<StoreManagerApplication[]>(
    []
  )

  const [loading, setLoading] = useState(true)

  const fetchApplications = useCallback(async () => {
    if (!session || !accessToken) return

    setLoading(true)

    try {
      let response = await apiFetch("/api/store-manager-applications/my", {
        method: "GET",
        accessToken,
        cache: "no-store",
      })

      if (response.status === 401) {
        const newToken = await refreshAccessToken()

        if (newToken) {
          response = await apiFetch("/api/store-manager-applications/my", {
            method: "GET",
            accessToken: newToken,
            cache: "no-store",
          })
        }
      }

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || "Could not load applications.")
      }

      const applicationData = Array.isArray(result)
        ? result
        : Array.isArray(result.data)
          ? result.data
          : Array.isArray(result.applications)
            ? result.applications
            : []

      setApplications(applicationData)
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Something went wrong."
      )
    } finally {
      setLoading(false)
    }
  }, [session, accessToken, refreshAccessToken])

  // Login redirect
  useEffect(() => {
    if (!isPending && !session) {
      router.replace(
        `/login?callbackURL=${encodeURIComponent(
          "/dashboard/customer/my-application"
        )}`
      )
    }
  }, [isPending, session, router])
useEffect(() => {
  if (isPending || !session || isTokenLoading || !accessToken) {
    return;
  }

  let ignore = false;

  const loadApplications = async () => {
    try {
      let response = await apiFetch(
        "/api/store-manager-applications/my",
        {
          method: "GET",
          accessToken,
          cache: "no-store",
        }
      );

      if (response.status === 401) {
        const newToken = await refreshAccessToken();

        if (newToken) {
          response = await apiFetch(
            "/api/store-manager-applications/my",
            {
              method: "GET",
              accessToken: newToken,
              cache: "no-store",
            }
          );
        }
      }

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Could not load applications."
        );
      }

      const data = Array.isArray(result)
        ? result
        : Array.isArray(result.data)
          ? result.data
          : Array.isArray(result.applications)
            ? result.applications
            : [];

      if (!ignore) {
        setApplications(data);
      }
    } catch (error) {
      if (!ignore) {
        toast.error(
          error instanceof Error
            ? error.message
            : "Something went wrong."
        );
      }
    } finally {
      if (!ignore) {
        setLoading(false);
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
  isTokenLoading,
  accessToken,
  refreshAccessToken,
]);

  const formatDate = (date?: string) => {
    if (!date) return "Not available"

    const parsedDate = new Date(date)

    if (Number.isNaN(parsedDate.getTime())) {
      return "Not available"
    }

    return parsedDate.toLocaleDateString("en-BD", {
      day: "numeric",
      month: "long",
      year: "numeric",
    })
  }

  const getStatusInfo = (status: ApplicationStatus) => {
    switch (status) {
      case "approved":
        return {
          label: "Approved",
          description:
            "Congratulations! Your store manager application has been approved.",
          icon: CheckCircle2,
          className: "bg-green-500/10 text-green-600 border-green-500/20",
        }

      case "rejected":
        return {
          label: "Rejected",
          description:
            "Your application was not approved. Check the reason below.",
          icon: XCircle,
          className: "bg-red-500/10 text-red-600 border-red-500/20",
        }

      default:
        return {
          label: "Pending",
          description: "Your application is waiting for administrator review.",
          icon: Clock,
          className: "bg-amber-500/10 text-amber-600 border-amber-500/20",
        }
    }
  }

  if (isPending || isTokenLoading || (!session && !isPending)) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/dashboard/customer"
            className="mb-3 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Dashboard
          </Link>

          <h1 className="text-2xl font-bold">My Store Applications</h1>

          <p className="mt-1 text-sm text-muted-foreground">
            Track your store manager application status.
          </p>
        </div>
        <button onClick={() => void fetchApplications()} disabled={loading}>
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {applications.length === 0 ? (
        <div className="rounded-2xl border bg-card px-6 py-16 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
            <Store className="h-8 w-8 text-primary" />
          </div>

          <h2 className="text-xl font-semibold">No Applications Found</h2>

          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            You have not submitted any store manager applications yet.
          </p>

          <Link
            href="/dashboard/customer/apply-store-manager"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-medium text-primary-foreground hover:opacity-90"
          >
            <Store className="h-4 w-4" />
            Apply Now
          </Link>
        </div>
      ) : (
        <div className="space-y-5">
          {applications.map((application) => {
            const statusInfo = getStatusInfo(application.status)

            const StatusIcon = statusInfo.icon

            return (
              <div
                key={application._id}
                className="overflow-hidden rounded-2xl border bg-card shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-4 border-b p-5 sm:p-6">
                  <div className="flex items-start gap-3">
                    <div className="rounded-xl bg-primary/10 p-3">
                      <Store className="h-6 w-6 text-primary" />
                    </div>

                    <div>
                      <h2 className="text-lg font-semibold">
                        {application.storeName}
                      </h2>

                      <p className="mt-1 text-sm text-muted-foreground">
                        {application.storeSlug}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-medium ${statusInfo.className}`}
                  >
                    <StatusIcon className="h-4 w-4" />
                    {statusInfo.label}
                  </span>
                </div>

                <div className="space-y-5 p-5 sm:p-6">
                  <div className="rounded-xl bg-muted/40 p-4">
                    <p className="font-medium">{statusInfo.description}</p>

                    <p className="mt-2 text-xs text-muted-foreground">
                      Submitted: {formatDate(application.createdAt)}
                    </p>
                  </div>

                  <div>
                    <h3 className="mb-3 flex items-center gap-2 font-semibold">
                      <FileText className="h-4 w-4" />
                      Store Information
                    </h3>

                    <p className="text-sm leading-7 text-muted-foreground">
                      {application.storeDescription}
                    </p>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="flex items-start gap-3 text-sm">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                      <div>
                        <p className="font-medium">Address</p>
                        <p className="mt-1 text-muted-foreground">
                          {application.address.street},{" "}
                          {application.address.city},{" "}
                          {application.address.country}
                          {application.address.postalCode
                            ? ` - ${application.address.postalCode}`
                            : ""}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3 text-sm">
                      <Phone className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                      <div>
                        <p className="font-medium">Phone</p>
                        <p className="mt-1 text-muted-foreground">
                          {application.phone}
                        </p>
                      </div>
                    </div>

                    {application.email && (
                      <div className="flex items-start gap-3 text-sm">
                        <Mail className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                        <div>
                          <p className="font-medium">Store Email</p>
                          <p className="mt-1 text-muted-foreground">
                            {application.email}
                          </p>
                        </div>
                      </div>
                    )}

                    <div className="flex items-start gap-3 text-sm">
                      <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                      <div>
                        <p className="font-medium">Last Updated</p>
                        <p className="mt-1 text-muted-foreground">
                          {formatDate(application.updatedAt)}
                        </p>
                      </div>
                    </div>
                  </div>

                  {application.status === "rejected" && (
                    <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-4">
                      <h3 className="font-semibold text-red-600">
                        Rejection Reason
                      </h3>

                      <p className="mt-2 text-sm text-muted-foreground">
                        {application.rejectionReason ||
                          "No rejection reason was provided."}
                      </p>
                    </div>
                  )}

                  {application.status === "approved" &&
                    application.reviewedAt && (
                      <p className="text-sm text-green-600">
                        Approved on {formatDate(application.reviewedAt)}
                      </p>
                    )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

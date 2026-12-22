"use client"

import { useEffect } from "react"
import { AlertTriangle, RefreshCw, Home, Leaf } from "lucide-react"
import Link from "next/link"

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error("GreenBasket Global Error:", error)
  }, [error])

  return (
    <html lang="en">
      <body>
        <main className="flex min-h-screen items-center justify-center bg-linear-to-br from-green-50 via-white to-emerald-50 px-4">
          <div className="w-full max-w-lg text-center">
            <div className="mx-auto mb-8 flex h-28 w-28 items-center justify-center rounded-3xl bg-red-50 shadow-lg shadow-red-100">
              <AlertTriangle size={55} className="text-red-500" />
            </div>

            <div className="mb-3 flex items-center justify-center gap-2 text-sm font-bold tracking-widest text-red-500 uppercase">
              <Leaf size={17} />
              GreenBasket Error
            </div>

            <h1 className="text-3xl font-extrabold text-gray-900 sm:text-4xl">
              Something went wrong!
            </h1>

            <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-gray-500">
              We are sorry for the inconvenience. An unexpected application
              error occurred. Please try again.
            </p>

            {error.digest && (
              <p className="mt-4 text-xs text-gray-400">
                Error Reference: {error.digest}
              </p>
            )}

            <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
              <button
                onClick={() => reset()}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-600 px-7 py-3.5 text-sm font-bold text-white transition hover:bg-green-700"
              >
                <RefreshCw size={18} />
                Try Again
              </button>

              <Link
                href="/"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-green-200 bg-white px-7 py-3.5 text-sm font-bold text-green-700 transition hover:bg-green-50"
              >
                <Home size={18} />
                Back to Home
              </Link>
            </div>

            <p className="mt-12 text-xs text-gray-400">
              GreenBasket · Fresh groceries, delivered with care.
            </p>
          </div>
        </main>
      </body>
    </html>
  )
}

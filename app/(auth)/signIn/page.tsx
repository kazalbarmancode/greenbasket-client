"use client"

import { useState, type FormEvent } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { authClient } from "@/lib/auth-client"
import { Eye, EyeOff } from "lucide-react"

export default function SignInPage() {
  const router = useRouter()

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [showPassword, setShowPassword] = useState(false)

  const handleSignIn = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError("")

    const formData = new FormData(e.currentTarget)

    const email = String(formData.get("email")).trim()
    const password = String(formData.get("password"))

    try {
      setLoading(true)

      const { error } = await authClient.signIn.email({
        email,
        password,
      })

      if (error) {
        setError(error.message || "Invalid email or password.")
        return
      }

      router.replace("/")
      router.refresh()
    } catch {
      setError("Unable to connect. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const inputClass =
    "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100"

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F5F9F3] px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-green-100 bg-white p-6 shadow-xl shadow-green-900/5 sm:p-8">
        {/* Header */}
        <div className="mb-8 text-center">
          <Link href="/" className="text-3xl font-extrabold text-green-700">
            GreenBasket<span className="text-lime-500">.</span>
          </Link>

          <h1 className="mt-6 text-2xl font-bold text-gray-900">
            Welcome Back!
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Sign in to continue shopping.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSignIn} className="space-y-5">
          {/* Email */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Email Address
            </label>

            <input
              name="email"
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
              required
              className={inputClass}
            />
          </div>

          {/* Password */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="text-sm font-semibold text-gray-700">
                Password
              </label>
              <span
                aria-disabled="true"
                title="Coming soon"
                className="cursor-not-allowed text-xs font-semibold text-gray-400"
              >
                Forgot Password?
              </span>
            </div>

            <div className="relative">
              <input
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                autoComplete="current-password"
                required
                className={`${inputClass} pr-12`}
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label="Toggle password visibility"
                className="absolute top-1/2 right-4 -translate-y-1/2 text-gray-500"
              >
                {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>
          </div>

          {/* Error */}
          {error && (
            <p
              role="alert"
              className="rounded-lg bg-red-50 p-3 text-sm text-red-600"
            >
              {error}
            </p>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-green-700 py-3 font-semibold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Signing In..." : "Sign In"}
          </button>
        </form>

        {/* Divider */}
        <div className="my-6 flex items-center gap-3">
          <div className="h-px flex-1 bg-gray-200" />
          <span className="text-xs text-gray-400">OR</span>
          <div className="h-px flex-1 bg-gray-200" />
        </div>

        {/* Google */}
        <button
          type="button"
          disabled
          className="w-full rounded-xl border border-gray-200 py-3 font-medium text-gray-600 opacity-60"
        >
          Continue with Google (Coming soon)
        </button>

        {/* Sign Up */}
        <p className="mt-7 text-center text-sm text-gray-600">
          Dont have an account?{" "}
          <Link
            href="/signUp"
            className="font-semibold text-green-700 hover:underline"
          >
            Create Account
          </Link>
        </p>

        <Link
          href="/"
          className="mt-5 block text-center text-sm text-gray-500 hover:text-green-700"
        >
          ← Back to Home
        </Link>
      </div>
    </main>
  )
}

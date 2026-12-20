"use client";

import Link from "next/link";
import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Menu, X, ShoppingCart, Search } from "lucide-react";

import { authClient } from "@/lib/auth-client";
import UserAvatar from "./shared/UserAvatar";

const API_URL = process.env.NEXT_PUBLIC_API_URL;
const CART_URL = "/dashboard/customer/cart";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [cartCount, setCartCount] = useState(0);

  const router = useRouter();

  const { data: session, isPending } = authClient.useSession();

  const user = session?.user;
  const userId = user?.id;

  const userName = user?.name || "User";
  const userEmail = user?.email || "";
  const userImage = user?.image || "";

  const userRole =
    (user as typeof user & { role?: string })?.role || "customer";

  const isCustomer = Boolean(user && userRole === "customer");
// Fetch cart count
const fetchCartCount = useCallback(async () => {
  if (isPending || !userId || userRole !== "customer") {
    setCartCount(0);
    return;
  }

  if (!API_URL) {
    console.error("NEXT_PUBLIC_API_URL is not configured.");
    return;
  }

  try {
    const response = await fetch(`${API_URL}/api/cart/count`, {
      method: "GET",
      credentials: "include",
      cache: "no-store",
    });

    const responseText = await response.text();

    // Unauthorized or blocked user
    if (response.status === 401 || response.status === 403) {
      setCartCount(0);
      return;
    }

    if (!response.ok) {
      console.error("Cart Count API Error:", {
        status: response.status,
        response: responseText,
      });
      return;
    }

    let result;

    try {
      result = JSON.parse(responseText);
    } catch {
      console.error("Invalid Cart Count API response:", responseText);
      return;
    }

    if (result.success) {
      setCartCount(
        Math.max(0, Number(result.data?.totalItems) || 0)
      );
    } else {
      setCartCount(0);
    }
  } catch (error) {
    console.error("Failed to fetch cart count:", error);
  }
}, [userId, userRole, isPending]);

  // Cart count effect
  useEffect(() => {
    if (isPending || !userId || userRole !== "customer") {
      return;
    }

    const timer = window.setTimeout(() => {
      void fetchCartCount();
    }, 0);

    const handleCartUpdate = () => {
      void fetchCartCount();
    };

    window.addEventListener("cart-updated", handleCartUpdate);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("cart-updated", handleCartUpdate);
    };
  }, [fetchCartCount, userId, userRole, isPending]);

  // Logout
  const handleLogout = async () => {
    try {
      await authClient.signOut();

      setCartCount(0);
      setIsOpen(false);

      router.replace("/");
      router.refresh();
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  // Close mobile menu
  const closeMobileMenu = () => {
    setIsOpen(false);
  };

  // User avatar
  const renderUserAvatar = () => (
    <UserAvatar
      userName={userName}
      userEmail={userEmail}
      userImage={userImage}
      role={userRole}
      onLogout={handleLogout}
    />
  );

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">

        {/* Logo */}
        <Link
          href="/"
          onClick={closeMobileMenu}
          className="flex shrink-0 items-center gap-2"
        >
          <Image
            src="/images/logo.png"
            alt="GreenBasket"
            width={45}
            height={45}
            priority
            className="h-10 w-10 object-contain"
          />

          <span className="text-xl font-extrabold tracking-tight text-green-700 sm:text-2xl">
            GreenBasket
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-6 lg:flex">

          {/* Home */}
          <Link
            href="/"
            className="text-sm font-semibold text-slate-600 transition-colors hover:text-green-700"
          >
            Home
          </Link>

          {/* Dashboard - Only Logged In Users */}
          {!isPending && user && (
            <Link
              href="/dashboard"
              className="text-sm font-semibold text-slate-600 transition-colors hover:text-green-700"
            >
              Dashboard
            </Link>
          )}

          {/* Other Navigation Links */}
          <Link
            href="/shop"
            className="text-sm font-semibold text-slate-600 transition-colors hover:text-green-700"
          >
            Shop
          </Link>

          <Link
            href="/categories"
            className="text-sm font-semibold text-slate-600 transition-colors hover:text-green-700"
          >
            Categories
          </Link>

          <Link
            href="/offers"
            className="text-sm font-semibold text-slate-600 transition-colors hover:text-green-700"
          >
            Offers
          </Link>

          <Link
            href="/about"
            className="text-sm font-semibold text-slate-600 transition-colors hover:text-green-700"
          >
            About Us
          </Link>
        </nav>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-3 lg:flex">

          {/* Search */}
          <Link
            href="/shop"
            aria-label="Search products"
            className="flex h-10 w-10 items-center justify-center rounded-full text-slate-600 transition hover:bg-green-50 hover:text-green-700"
          >
            <Search size={20} />
          </Link>

          {/* Desktop Cart */}
          {isCustomer && (
            <Link
              href={CART_URL}
              aria-label={`Shopping cart with ${cartCount} items`}
              className="relative flex h-10 w-10 items-center justify-center rounded-full text-slate-700 transition hover:bg-green-50 hover:text-green-700"
            >
              <ShoppingCart size={21} />

              {cartCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-green-600 px-1 text-[10px] font-bold text-white">
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              )}
            </Link>
          )}

          {/* Authentication */}
          {isPending ? (
            <div className="h-10 w-24 animate-pulse rounded-full bg-slate-100" />
          ) : user ? (
            renderUserAvatar()
          ) : (
            <>
              <Link
                href="/signIn"
                className="px-4 py-2 text-sm font-semibold text-slate-700 transition hover:text-green-700"
              >
                Sign In
              </Link>

              <Link
                href="/signUp"
                className="rounded-full bg-green-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-green-700"
              >
                Sign Up
              </Link>
            </>
          )}
        </div>

        {/* Mobile Actions */}
        <div className="flex items-center gap-2 lg:hidden">

          {/* Mobile Cart */}
          {!isPending && isCustomer && (
            <Link
              href={CART_URL}
              aria-label={`Shopping cart with ${cartCount} items`}
              className="relative flex h-10 w-10 items-center justify-center rounded-full text-slate-700 hover:bg-green-50"
            >
              <ShoppingCart size={21} />

              {cartCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-green-600 px-1 text-[10px] font-bold text-white">
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              )}
            </Link>
          )}

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setIsOpen((previous) => !previous)}
            aria-label={isOpen ? "Close menu" : "Open menu"}
            aria-expanded={isOpen}
            className="flex h-10 w-10 items-center justify-center rounded-full text-slate-700 transition hover:bg-slate-100"
          >
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-5 shadow-lg lg:hidden">

          <nav className="flex flex-col gap-1">

            {/* Home */}
            <Link
              href="/"
              onClick={closeMobileMenu}
              className="rounded-lg px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-green-50 hover:text-green-700"
            >
              Home
            </Link>

            {/* Dashboard */}
            {!isPending && user && (
              <Link
                href="/dashboard"
                onClick={closeMobileMenu}
                className="rounded-lg bg-green-50 px-4 py-3 text-sm font-semibold text-green-700 transition hover:bg-green-100"
              >
                Dashboard
              </Link>
            )}

            {/* Other Links */}
            <Link
              href="/shop"
              onClick={closeMobileMenu}
              className="rounded-lg px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-green-50 hover:text-green-700"
            >
              Shop
            </Link>

            <Link
              href="/categories"
              onClick={closeMobileMenu}
              className="rounded-lg px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-green-50 hover:text-green-700"
            >
              Categories
            </Link>

            <Link
              href="/offers"
              onClick={closeMobileMenu}
              className="rounded-lg px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-green-50 hover:text-green-700"
            >
              Offers
            </Link>

            <Link
              href="/about"
              onClick={closeMobileMenu}
              className="rounded-lg px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-green-50 hover:text-green-700"
            >
              About Us
            </Link>
          </nav>

          <div className="my-4 border-t border-slate-100" />

          {/* Mobile Authentication */}
          {isPending ? (
            <div className="h-10 animate-pulse rounded-lg bg-slate-100" />
          ) : user ? (
            <div className="flex flex-col gap-4">
              {renderUserAvatar()}
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              <Link
                href="/signIn"
                onClick={closeMobileMenu}
                className="rounded-full border border-slate-300 px-5 py-3 text-center text-sm font-semibold text-slate-700"
              >
                Sign In
              </Link>

              <Link
                href="/signUp"
                onClick={closeMobileMenu}
                className="rounded-full bg-green-600 px-5 py-3 text-center text-sm font-semibold text-white"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}



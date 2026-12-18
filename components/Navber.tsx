
"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Menu, X, ShoppingCart, Search } from "lucide-react";

import { authClient } from "@/lib/auth-client";
import UserAvatar from "./shared/UserAvatar";

const navLinks = [
  { name: "Home", href: "/" },
  { name: "Shop", href: "/shop" },
  { name: "Categories", href: "/categories" },
  { name: "Offers", href: "/offers" },
  { name: "About Us", href: "/about" },
];

const dashboardRoutes: Record<string, string> = {
  admin: "/admin/dashboard",
  store_manager: "/manager/dashboard",
  customer: "/dashboard",
  user: "/dashboard",
};

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const router = useRouter();

  // Better Auth session
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;

  const userName = user?.name || "User";
  const userEmail = user?.email || "";
  const userImage = user?.image || "";

  // User role
  const userRole =
    (user as typeof user & { role?: string })?.role || "customer";

  // Role-based Dashboard URL
  const dashboardHref = dashboardRoutes[userRole] || "/dashboard";

  // Temporary cart count
  const cartCount = 0;

  // Logout
  const handleLogout = async () => {
    try {
      await authClient.signOut();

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

  // Reusable Avatar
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
    <header className="sticky top-0 z-50 w-full border-b border-green-100 bg-white">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3 lg:px-8">

        {/* Logo */}
        <Link
          href="/"
          className="flex items-center"
          onClick={closeMobileMenu}
        >
          <Image
            src="/images/logo.png"
            alt="GreenBasket Logo"
            width={200}
            height={80}
            className="h-14 w-36 object-contain"
          />
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-7 md:flex">
          <Link
            href="/"
            className="text-sm font-semibold text-gray-700 transition hover:text-green-600"
          >
            Home
          </Link>

          <Link
            href="/shop"
            className="text-sm font-semibold text-gray-700 transition hover:text-green-600"
          >
            Shop
          </Link>

          {user && (
            <Link
              href={dashboardHref}
              className="text-sm font-semibold text-gray-700 transition hover:text-green-600"
            >
              Dashboard
            </Link>
          )}

          {navLinks.slice(2).map((link) => (
            <Link
              key={link.name}
              href={link.href}
              className="text-sm font-semibold text-gray-700 transition hover:text-green-600"
            >
              {link.name}
            </Link>
          ))}
        </div>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-4 md:flex">

          {/* Search */}
          <button
            type="button"
            aria-label="Search"
            className="rounded-full p-2 text-gray-700 transition hover:bg-green-50 hover:text-green-700"
          >
            <Search size={21} />
          </button>

          {/* Shopping Cart */}
          <Link
            href="/cart"
            aria-label="Shopping cart"
            className="relative rounded-full p-2 text-gray-700 transition hover:bg-green-50"
          >
            <ShoppingCart size={22} />

            <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-green-600 px-1 text-xs font-bold text-white">
              {cartCount}
            </span>
          </Link>

          {/* Authentication */}
          {isPending ? (
            <div className="h-10 w-10 animate-pulse rounded-full bg-gray-100" />
          ) : user ? (
            renderUserAvatar()
          ) : (
            <>
              <Link
                href="/signIn"
                className="rounded-lg border border-green-600 px-5 py-2.5 text-sm font-semibold text-green-700 transition hover:bg-green-50"
              >
                Sign In
              </Link>

              <Link
                href="/signUp"
                className="rounded-lg bg-green-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-green-700"
              >
                Sign Up
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="rounded-lg p-2 text-gray-700 transition hover:bg-green-50 md:hidden"
          aria-label="Toggle menu"
          aria-expanded={isOpen}
        >
          {isOpen ? <X size={25} /> : <Menu size={25} />}
        </button>
      </nav>

      {/* Mobile Navigation */}
      {isOpen && (
        <div className="border-t border-green-100 bg-white px-5 py-4 md:hidden">
          <div className="flex flex-col gap-4">

            {/* Home */}
            <Link
              href="/"
              onClick={closeMobileMenu}
              className="font-medium text-gray-700 transition hover:text-green-600"
            >
              Home
            </Link>

            {/* Shop */}
            <Link
              href="/shop"
              onClick={closeMobileMenu}
              className="font-medium text-gray-700 transition hover:text-green-600"
            >
              Shop
            </Link>

            {/* Role Based Dashboard */}
            {user && (
              <Link
                href={dashboardHref}
                onClick={closeMobileMenu}
                className="font-medium text-gray-700 transition hover:text-green-600"
              >
                Dashboard
              </Link>
            )}

            {/* Other Navigation Links */}
            {navLinks.slice(2).map((link) => (
              <Link
                key={link.name}
                href={link.href}
                onClick={closeMobileMenu}
                className="font-medium text-gray-700 transition hover:text-green-600"
              >
                {link.name}
              </Link>
            ))}

            {/* Mobile Search */}
            <button
              type="button"
              className="flex items-center gap-2 text-left font-medium text-gray-700"
            >
              <Search size={19} />
              Search Products
            </button>

            {/* Mobile Cart */}
            <Link
              href="/cart"
              onClick={closeMobileMenu}
              className="flex items-center gap-2 text-gray-700"
            >
              <ShoppingCart size={19} />
              Shopping Cart ({cartCount})
            </Link>

            {/* Mobile Authentication */}
            <div className="flex items-center justify-end border-t border-gray-100 pt-4">
              {isPending ? (
                <div className="h-10 w-10 animate-pulse rounded-full bg-gray-100" />
              ) : user ? (
                renderUserAvatar()
              ) : (
                <div className="flex w-full gap-3">
                  <Link
                    href="/signIn"
                    onClick={closeMobileMenu}
                    className="flex-1 rounded-lg border border-green-600 py-2 text-center font-semibold text-green-700 transition hover:bg-green-50"
                  >
                    Sign In
                  </Link>

                  <Link
                    href="/signUp"
                    onClick={closeMobileMenu}
                    className="flex-1 rounded-lg bg-green-600 py-2 text-center font-semibold text-white transition hover:bg-green-700"
                  >
                    Sign Up
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

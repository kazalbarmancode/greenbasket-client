"use client"

import Link from "next/link"
import { useState } from "react"
import { Menu, X, ShoppingCart, Search } from "lucide-react"
import Image from "next/image"

const navLinks = [
  { name: "Home", href: "/" },
  { name: "Shop", href: "/shop" },
  { name: "Categories", href: "/categories" },
  { name: "Offers", href: "/offers" },
  { name: "About Us", href: "/about" },
]

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false)

  // পরে Backend/Cart Context থেকে dynamic count আনবে
  const cartCount = 0

  return (
    <header className="sticky top-0 z-50 w-full border-b border-green-100 bg-white">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3 lg:px-8">
        <Link href="/" className="flex items-center">
          <Image
            src="/images/logo.png"
            alt="GreenBasket Logo"
            width={200}
            height={80}
            className="h-14 w-36 object-contain"
          />
        </Link>

        <div className="hidden items-center gap-7 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              className="text-sm font-semibold text-gray-700 transition hover:text-green-600"
            >
              {link.name}
            </Link>
          ))}
        </div>

        <div className="hidden items-center gap-4 md:flex">
          <button
            aria-label="Search"
            className="rounded-full p-2 text-gray-700 transition hover:bg-green-50 hover:text-green-700"
          >
            <Search size={21} />
          </button>

          <Link
            href="/cart"
            className="relative rounded-full p-2 text-gray-700 hover:bg-green-50"
          >
            <ShoppingCart size={22} />
            <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-green-600 px-1 text-xs font-bold text-white">
              {cartCount}
            </span>
          </Link>

          <Link
            href="/login"
            className="rounded-lg border border-green-600 px-5 py-2.5 text-sm font-semibold text-green-700 transition hover:bg-green-50"
          >
            Login
          </Link>

          <Link
            href="/register"
            className="rounded-lg bg-green-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-green-700"
          >
            Register
          </Link>
        </div>

        <button
          onClick={() => setIsOpen(!isOpen)}
          className="rounded-lg p-2 text-gray-700 hover:bg-green-50 md:hidden"
          aria-label="Toggle menu"
        >
          {isOpen ? <X size={25} /> : <Menu size={25} />}
        </button>
      </nav>

      {isOpen && (
        <div className="border-t border-green-100 bg-white px-5 py-4 md:hidden">
          <div className="flex flex-col gap-4">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                onClick={() => setIsOpen(false)}
                className="font-medium text-gray-700 hover:text-green-600"
              >
                {link.name}
              </Link>
            ))}

            <Link href="/cart" onClick={() => setIsOpen(false)}>
              Shopping Cart ({cartCount})
            </Link>

            <div className="flex gap-3 border-t border-gray-100 pt-4">
              <Link
                href="/login"
                className="flex-1 rounded-lg border border-green-600 py-2 text-center font-semibold text-green-700"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="flex-1 rounded-lg bg-green-600 py-2 text-center font-semibold text-white"
              >
                Register
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}

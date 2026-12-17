import Image from "next/image"
import Link from "next/link"
import { MapPin, Phone, Mail, } from "lucide-react"

import { SiFacebook, SiInstagram, SiX, SiYoutube } from "react-icons/si"
import Newsletter from "./Newsletter"
const quickLinks = [
  { name: "Home", href: "/" },
  { name: "Shop", href: "/shop" },
  { name: "Categories", href: "/categories" },
  { name: "Offers", href: "/offers" },
  { name: "About Us", href: "/about" },
  { name: "Contact Us", href: "/contact" },
]

const categories = [
  "Fresh Fruits",
  "Vegetables",
  "Dairy & Eggs",
  "Meat & Fish",
  "Beverages",
  "Snacks & Foods",
]

const supportLinks = [
  "Help Center",
  "FAQs",
  "Privacy Policy",
  "Terms & Conditions",
  "Return Policy",
]

export default function Footer() {
  return (
    <footer className="bg-[#123D2B] text-white">
      <div className="mx-auto max-w-7xl px-6 pt-16 pb-12 lg:px-8">
        <div className="grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link href="/" className="inline-flex items-center">
              <Image
                src="/images/logo.png"
                alt="GreenBasket Logo"
                width={180}
                height={70}
                className="h-14 w-40 object-contain"
              />
            </Link>

            <p className="mt-5 max-w-xs text-sm leading-7 text-green-100/75">
              Your trusted grocery shopping partner. Get fresh, quality
              groceries delivered right to your doorstep.
            </p>

            <div className="mt-6 flex gap-3">
              {[
                {
                  Icon: SiFacebook,
                  href: "https://facebook.com",
                  label: "Facebook",
                },
                {
                  Icon: SiInstagram,
                  href: "https://instagram.com",
                  label: "Instagram",
                },
                { Icon: SiX, href: "https://x.com", label: "X" },
                {
                  Icon: SiYoutube,
                  href: "https://youtube.com",
                  label: "YouTube",
                },
              ].map(({ Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 transition hover:bg-red-600/90"
                >
                  <Icon size={18} />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h3 className="mb-6 text-lg font-bold">Quick Links</h3>
            <ul className="space-y-4">
              {quickLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-sm text-green-100/75 transition hover:pl-1 hover:text-lime-300"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-6 text-lg font-bold">Categories</h3>
            <ul className="space-y-4">
              {categories.map((category) => (
                <li key={category}>
                  <Link
                    href="/shop"
                    className="text-sm text-green-100/75 transition hover:pl-1 hover:text-lime-300"
                  >
                    {category}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-6 text-lg font-bold">Get In Touch</h3>

            <ul className="space-y-5 text-sm text-green-100/75">
              <li className="flex items-start gap-3">
                <MapPin size={19} className="shrink-0 text-lime-400" />
                <span>Bangladesh</span>
              </li>

              <li className="flex items-center gap-3">
                <Phone size={19} className="shrink-0 text-lime-400" />
                <span>+8801614173598</span>
              </li>

              <li className="flex items-center gap-3">
                <Mail size={19} className="shrink-0 text-lime-400" />
                <span>support@greenbasket.com</span>
              </li>
            </ul>

            <h4 className="mt-7 mb-3 font-semibold">Customer Support</h4>

            <ul className="space-y-3">
              {supportLinks.map((item) => (
                <li key={item}>
                  <Link
                    href="/contact"
                    className="text-sm text-green-100/75 transition hover:text-lime-300"
                  >
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

       <Newsletter></Newsletter>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 py-6 text-center text-xs text-green-100/60 md:flex-row lg:px-8">
          <p>© {new Date().getFullYear()} GreenBasket. All rights reserved.</p>

          <p>Fresh Groceries, Healthier Life.</p>
        </div>
      </div>
    </footer>
  )
}

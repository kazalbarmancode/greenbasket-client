
"use client";

import { motion } from "framer-motion";
import {
  Leaf,
  Wallet,
  Truck,
  ShieldCheck,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import Link from "next/link";

const benefits = [
  {
    icon: Leaf,
    title: "Fresh & Quality Products",
    description:
      "We carefully select fresh fruits, vegetables, and groceries to bring quality products to your doorstep.",
    points: ["Freshly sourced products", "Quality checked items"],
  },
  {
    icon: Wallet,
    title: "Affordable Prices",
    description:
      "Enjoy everyday essentials at competitive prices with special discounts and exclusive deals.",
    points: ["Budget-friendly prices", "Regular special offers"],
  },
  {
    icon: Truck,
    title: "Fast & Reliable Delivery",
    description:
      "Get your groceries delivered quickly and safely, right to your home whenever you need them.",
    points: ["Convenient home delivery", "Reliable order tracking"],
  },
  {
    icon: ShieldCheck,
    title: "Secure Payments",
    description:
      "Shop with confidence using secure payment options designed to protect your transactions.",
    points: ["Secure online payments", "Cash on delivery"],
  },
];

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.15,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 35 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: "easeOut" as const },
  },
};

export default function WhyChooseGreenBasket() {
  return (
    <section className="relative overflow-hidden bg-linear-to-b from-white to-green-50/70 py-20 md:py-28">
      {/* Background Decoration */}
      <div className="pointer-events-none absolute -left-32 top-20 h-72 w-72 rounded-full bg-green-200/30 blur-3xl" />
      <div className="pointer-events-none absolute -right-32 bottom-10 h-72 w-72 rounded-full bg-lime-200/30 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6 }}
          className="mx-auto mb-14 max-w-2xl text-center"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-green-200 bg-green-100 px-4 py-2 text-sm font-semibold text-green-700">
            <Leaf size={16} />
            Why GreenBasket?
          </span>

          <h2 className="mt-5 text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl lg:text-5xl">
            Why Choose{" "}
            <span className="text-green-600">GreenBasket?</span>
          </h2>

          <p className="mt-5 text-base leading-7 text-gray-600 sm:text-lg">
            We make grocery shopping simple, affordable, and convenient.
            Experience a better way to shop for your everyday essentials.
          </p>
        </motion.div>

        {/* Benefits Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.15 }}
          className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4"
        >
          {benefits.map((benefit, index) => {
            const Icon = benefit.icon;

            return (
              <motion.div
                key={benefit.title}
                variants={itemVariants}
                whileHover={{ y: -8 }}
                className="group rounded-2xl border border-green-100 bg-white p-7 shadow-sm transition-all duration-300 hover:border-green-300 hover:shadow-xl hover:shadow-green-900/10"
              >
                <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-green-100 text-green-600 transition-all duration-300 group-hover:bg-green-600 group-hover:text-white">
                  <Icon size={28} strokeWidth={1.8} />
                </div>

                <span className="text-sm font-bold text-green-600">
                  0{index + 1}
                </span>

                <h3 className="mt-2 text-xl font-bold text-gray-900">
                  {benefit.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-gray-600">
                  {benefit.description}
                </p>

                <ul className="mt-5 space-y-3">
                  {benefit.points.map((point) => (
                    <li
                      key={point}
                      className="flex items-center gap-2 text-sm text-gray-700"
                    >
                      <CheckCircle2
                        size={17}
                        className="shrink-0 text-green-600"
                      />
                      {point}
                    </li>
                  ))}
                </ul>
              </motion.div>
            );
          })}
        </motion.div>

        {/* Bottom CTA */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mt-14 flex flex-col items-center justify-between gap-6 rounded-3xl bg-green-700 px-7 py-9 text-center text-white sm:px-10 md:flex-row md:text-left"
        >
          <div>
            <h3 className="text-2xl font-bold sm:text-3xl">
              Grocery Shopping Made Better!
            </h3>
            <p className="mt-2 text-sm leading-6 text-green-100 sm:text-base">
              Fresh products, great prices, and convenient delivery — all in
              one place.
            </p>
          </div>

          <Link
            href="/shop"
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-white px-6 py-3 font-semibold text-green-700 transition-all duration-300 hover:bg-green-50 hover:shadow-lg"
          >
            Start Shopping
            <ArrowRight size={18} />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}

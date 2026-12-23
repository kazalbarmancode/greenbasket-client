
"use client";

import { motion } from "framer-motion";
import {
  Search,
  ShoppingCart,
  CreditCard,
  Truck,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import Link from "next/link";

const steps = [
  {
    number: "01",
    title: "Browse Products",
    description:
      "Explore our wide range of fresh groceries, fruits, vegetables, and everyday essentials.",
    icon: Search,
  },
  {
    number: "02",
    title: "Add to Cart",
    description:
      "Choose your favorite products, select the quantity, and add them to your shopping cart.",
    icon: ShoppingCart,
  },
  {
    number: "03",
    title: "Place Your Order",
    description:
      "Review your cart, provide your delivery details, and complete your checkout securely.",
    icon: CreditCard,
  },
  {
    number: "04",
    title: "Enjoy Your Delivery",
    description:
      "Sit back and relax while we deliver your groceries straight to your doorstep.",
    icon: Truck,
  },
];

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.18,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 35 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: "easeOut" as const,
    },
  },
};

export default function HowItWorks() {
  return (
    <section className="relative overflow-hidden bg-white py-20 md:py-28">
      {/* Background Decorations */}
      <div className="pointer-events-none absolute left-0 top-20 h-64 w-64 rounded-full bg-green-100/60 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 right-0 h-72 w-72 rounded-full bg-lime-100/50 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6 }}
          className="mx-auto mb-16 max-w-2xl text-center"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-green-200 bg-green-50 px-4 py-2 text-sm font-semibold text-green-700">
            <CheckCircle2 size={16} />
            Simple & Convenient
          </span>

          <h2 className="mt-5 text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl lg:text-5xl">
            How <span className="text-green-600">GreenBasket</span> Works
          </h2>

          <p className="mt-5 text-base leading-7 text-gray-600 sm:text-lg">
            Getting your favorite groceries has never been easier.
            Follow these four simple steps and enjoy hassle-free shopping.
          </p>
        </motion.div>

        {/* Steps */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.15 }}
          className="relative grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6"
        >
          {/* Connecting Line */}
          <div className="absolute left-[12%] right-[12%] top-10 hidden border-t-2 border-dashed border-green-200 lg:block" />

          {steps.map((step) => {
            const Icon = step.icon;

            return (
              <motion.div
                key={step.number}
                variants={itemVariants}
                whileHover={{ y: -8 }}
                className="group relative flex flex-col items-center text-center"
              >
                {/* Icon */}
                <div className="relative z-10 flex h-20 w-20 items-center justify-center rounded-3xl border border-green-100 bg-white text-green-600 shadow-lg shadow-green-900/5 transition-all duration-300 group-hover:border-green-600 group-hover:bg-green-600 group-hover:text-white group-hover:shadow-xl">
                  <Icon size={32} strokeWidth={1.8} />
                </div>

                {/* Step Number */}
                <span className="mt-6 rounded-full bg-green-100 px-4 py-1.5 text-xs font-bold tracking-wider text-green-700">
                  STEP {step.number}
                </span>

                <h3 className="mt-4 text-xl font-bold text-gray-900 transition-colors group-hover:text-green-700">
                  {step.title}
                </h3>

                <p className="mt-3 max-w-xs text-sm leading-7 text-gray-600">
                  {step.description}
                </p>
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
          className="mt-20 rounded-3xl bg-linear-to-r from-green-700 to-green-600 px-6 py-10 text-center shadow-xl shadow-green-900/10 sm:px-10"
        >
          <h3 className="text-2xl font-bold text-white sm:text-3xl">
            Ready to Experience Easier Grocery Shopping?
          </h3>

          <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-green-100 sm:text-base">
            Discover fresh products, amazing deals, and convenient home
            delivery with GreenBasket.
          </p>

          <Link
            href="/shop"
            className="mt-7 inline-flex items-center gap-2 rounded-xl bg-white px-7 py-3.5 font-semibold text-green-700 transition-all duration-300 hover:bg-green-50 hover:shadow-lg"
          >
            Start Shopping
            <ArrowRight size={18} />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}


"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

const slides = [
  {
    id: 1,
    subtitle: "FRESH & ORGANIC",
    title: "Fresh Groceries,\nFresh Life.",
    description:
      "Discover fresh fruits and vegetables delivered straight to your doorstep. Enjoy freshness and quality every day.",
    image: "/images/img1.jpg",
    button: "Shop Now",
  },
  {
    id: 2,
    subtitle: "EASY GROCERY SHOPPING",
    title: "Your Daily Needs,\nOne Place.",
    description:
      "Shop your daily essentials easily from your favorite grocery stores. Everything you need is just a click away.",
    image: "/images/img2.jpg",
    button: "Explore Products",
  },
  {
    id: 3,
    subtitle: "FAST & RELIABLE DELIVERY",
    title: "Freshness Delivered\nto Your Door.",
    description:
      "Enjoy convenient grocery shopping with fast and reliable delivery right at your doorstep.",
    image: "/images/img3.jpg",
    button: "Start Shopping",
  },
];

const textContainer = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.22,
      delayChildren: 0.15,
    },
  },
};

const textItem = {
  hidden: {
    opacity: 0,
    y: 28,
    filter: "blur(5px)",
  },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: {
      duration: 0.9,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  },
};

export default function Hero() {
  const [current, setCurrent] = useState(0);

  const nextSlide = () => {
    setCurrent((prev) => (prev + 1) % slides.length);
  };

  const prevSlide = () => {
    setCurrent((prev) => (prev - 1 + slides.length) % slides.length);
  };

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length);
    }, 7000);

    return () => clearInterval(timer);
  }, []);

  const slide = slides[current];

  return (
    <section className="relative flex min-h-145 items-center overflow-hidden bg-[#183D2B] md:min-h-162.5 lg:min-h-175.5">

      <AnimatePresence mode="sync">
        <motion.div
          key={slide.id}
          initial={{ opacity: 0, scale: 1.08 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{
            opacity: {
              duration: 1.2,
              ease: "easeInOut",
            },
            scale: {
              duration: 8,
              ease: "linear",
            },
          }}
          className="absolute inset-0"
        >
          <Image
            src={slide.image}
            alt={slide.subtitle}
            fill
            priority={current === 0}
            sizes="100vw"
            className="object-cover"
          />
        </motion.div>
      </AnimatePresence>

      <div className="absolute inset-0 bg-linear-to-r from-[#102D20]/95 via-[#183D2B]/75 to-[#183D2B]/15" />

      <div className="absolute inset-0 bg-linear-to-t from-black/40 via-transparent to-black/10" />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 py-20 md:px-8 lg:px-12">

        <AnimatePresence mode="wait">
          <motion.div
            key={slide.id}
            variants={textContainer}
            initial="hidden"
            animate="visible"
            exit="hidden"
            className="max-w-2xl"
          >
            {/* Subtitle */}
            <motion.div variants={textItem}>
              <span className="inline-flex items-center gap-2 rounded-full border border-green-300/40 bg-green-400/15 px-5 py-2.5 text-xs font-bold tracking-[0.2em] text-green-300 backdrop-blur-md md:text-sm">
                <span className="h-2 w-2 animate-pulse rounded-full bg-green-400" />
                {slide.subtitle}
              </span>
            </motion.div>

            <h1 className="mt-7 space-y-1 text-4xl font-extrabold leading-[1.12] tracking-tight text-white sm:text-5xl md:text-6xl lg:text-7xl">
              {slide.title.split("\n").map((line, index) => (
                <motion.span
                  key={`${slide.id}-${index}`}
                  variants={textItem}
                  className="block"
                >
                  {line}
                </motion.span>
              ))}
            </h1>

            <motion.p
              variants={textItem}
              className="mt-7 max-w-xl text-base leading-8 text-white/85 sm:text-lg md:text-xl"
            >
              {slide.description}
            </motion.p>

            <motion.div variants={textItem}>
              <Link
                href="/shop"
                className="group mt-9 inline-flex items-center gap-3 rounded-full bg-[#25A244] px-8 py-4 font-bold text-white shadow-xl shadow-green-950/20 transition-all duration-500 hover:-translate-y-1 hover:bg-[#168632] hover:shadow-2xl"
              >
                {slide.button}

                <ArrowRight
                  size={20}
                  className="transition-transform duration-500 group-hover:translate-x-1.5"
                />
              </Link>
            </motion.div>
          </motion.div>
        </AnimatePresence>

        <div className="mt-16 flex items-center justify-between">

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3">
              {slides.map((item, index) => (
                <button
                  key={item.id}
                  onClick={() => setCurrent(index)}
                  aria-label={`Go to slide ${index + 1}`}
                  aria-current={current === index ? "true" : undefined}
                  className={`h-2.5 rounded-full transition-all duration-500 ${
                    current === index
                      ? "w-10 bg-green-400"
                      : "w-2.5 bg-white/50 hover:bg-white"
                  }`}
                />
              ))}
            </div>

            <span className="text-sm font-semibold tracking-wider text-white">
              0{current + 1} / 0{slides.length}
            </span>
          </div>

          <div className="flex gap-3">
            <button
              onClick={prevSlide}
              aria-label="Previous slide"
              className="flex h-12 w-12 items-center justify-center rounded-full border border-white/40 bg-white/10 text-white backdrop-blur-md transition-all duration-500 hover:scale-110 hover:bg-white hover:text-green-800"
            >
              <ChevronLeft size={24} />
            </button>

            <button
              onClick={nextSlide}
              aria-label="Next slide"
              className="flex h-12 w-12 items-center justify-center rounded-full border border-white/40 bg-white/10 text-white backdrop-blur-md transition-all duration-500 hover:scale-110 hover:bg-white hover:text-green-800"
            >
              <ChevronRight size={24} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

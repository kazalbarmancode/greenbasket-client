
import Link from "next/link";
import {
  ArrowRight,
  Leaf,
  Heart,
  ShieldCheck,
  Truck,
  Users,
  Target,
  Eye,
  Sprout,
  ShoppingBasket,
  CheckCircle2,
} from "lucide-react";

const values = [
  {
    icon: Leaf,
    title: "Freshness First",
    description:
      "We prioritize fresh, quality products to bring healthy choices to your everyday table.",
  },
  {
    icon: ShieldCheck,
    title: "Quality & Trust",
    description:
      "We believe in transparency, reliable service, and products you can confidently choose.",
  },
  {
    icon: Heart,
    title: "Customer Happiness",
    description:
      "Your satisfaction matters. We work to make every shopping experience simple and enjoyable.",
  },
  {
    icon: Sprout,
    title: "Responsible Growth",
    description:
      "We support local stores and encourage a more connected and sustainable grocery ecosystem.",
  },
];

const benefits = [
  {
    icon: ShoppingBasket,
    title: "Wide Product Selection",
    description:
      "Explore everyday groceries, fresh produce, bakery items, and more in one place.",
  },
  {
    icon: ShieldCheck,
    title: "Trusted Shopping",
    description:
      "Enjoy a convenient shopping experience with a focus on product quality and reliability.",
  },
  {
    icon: Truck,
    title: "Convenient Delivery",
    description:
      "Get your grocery orders delivered conveniently without unnecessary shopping trips.",
  },
  {
    icon: Users,
    title: "Supporting Local Stores",
    description:
      "Discover products from stores and connect with your local grocery community.",
  },
];

export default function AboutPage() {
  return (
    <main className="overflow-hidden bg-white">
      {/* Hero */}
      <section className="relative bg-linear-to-br from-emerald-800 via-emerald-700 to-teal-600 px-4 py-20 text-white sm:px-6 lg:px-8 lg:py-28">
        <div className="absolute -right-20 -top-24 h-80 w-80 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -bottom-32 -left-20 h-96 w-96 rounded-full bg-emerald-300/10 blur-3xl" />

        <div className="relative mx-auto max-w-7xl">
          <div className="grid items-center gap-12 md:grid-cols-2">
            <div>
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold">
                <Leaf size={17} />
                Get to Know GreenBasket
              </div>

              <h1 className="text-4xl font-extrabold leading-tight sm:text-5xl lg:text-6xl">
                Making Grocery
                <span className="block text-emerald-200">
                  Shopping Better.
                </span>
              </h1>

              <p className="mt-6 max-w-xl text-base leading-8 text-emerald-50 sm:text-lg">
                GreenBasket is a smart grocery marketplace designed to
                make everyday shopping easier, more convenient, and
                more accessible. We bring customers and local stores
                together through one simple platform.
              </p>

              <div className="mt-8 flex flex-wrap gap-4">
                <Link
                  href="/shop"
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 font-bold text-emerald-700 transition hover:-translate-y-1 hover:bg-emerald-50"
                >
                  Explore Products
                  <ArrowRight size={18} />
                </Link>

                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/40 px-6 py-3.5 font-semibold text-white transition hover:bg-white/10"
                >
                  Contact Us
                </Link>
              </div>
            </div>

            <div className="relative hidden md:block">
              <div className="rounded-[2rem] border border-white/20 bg-white/10 p-8 shadow-2xl backdrop-blur-sm">
                <div className="rounded-3xl bg-white p-8 text-center text-slate-900">
                  <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-emerald-100">
                    <ShoppingBasket
                      size={52}
                      className="text-emerald-600"
                    />
                  </div>

                  <h2 className="mt-6 text-3xl font-extrabold">
                    GreenBasket
                  </h2>

                  <p className="mt-3 text-slate-500">
                    Fresh Choices. Better Living.
                  </p>

                  <div className="mt-8 flex items-center justify-center gap-2 text-sm font-semibold text-emerald-600">
                    <CheckCircle2 size={18} />
                    Your Everyday Grocery Partner
                  </div>
                </div>
              </div>

              <div className="absolute -bottom-5 -left-5 flex items-center gap-3 rounded-2xl bg-yellow-300 px-5 py-4 font-bold text-emerald-950 shadow-xl">
                <Leaf size={24} />
                Freshness Matters
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Introduction */}
      <section className="px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-7xl items-center gap-12 md:grid-cols-2">
          <div>
            <div className="mb-3 flex items-center gap-2 font-semibold text-emerald-600">
              <Sprout size={19} />
              Who We Are
            </div>

            <h2 className="text-3xl font-extrabold leading-tight text-slate-900 sm:text-4xl">
              A Smarter Way to Shop for Everyday Essentials
            </h2>

            <p className="mt-6 leading-8 text-slate-600">
              GreenBasket is built around a simple idea: grocery
              shopping should be convenient, reliable, and accessible
              to everyone.
            </p>

            <p className="mt-4 leading-8 text-slate-600">
              Our marketplace connects customers with grocery stores
              through a digital platform where they can discover
              products, compare prices, manage their carts, and place
              orders with ease.
            </p>

            <p className="mt-4 leading-8 text-slate-600">
              Whether you need fresh fruits, vegetables, bakery items,
              or daily essentials, GreenBasket helps make the shopping
              experience more organized and convenient.
            </p>
          </div>

          <div className="rounded-3xl bg-emerald-50 p-8 sm:p-12">
            <div className="grid grid-cols-2 gap-5">
              <div className="rounded-2xl bg-white p-6 shadow-sm">
                <Leaf size={32} className="text-emerald-600" />
                <h3 className="mt-4 font-bold text-slate-900">
                  Fresh Choices
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  Everyday grocery essentials.
                </p>
              </div>

              <div className="rounded-2xl bg-white p-6 shadow-sm">
                <Heart size={32} className="text-rose-500" />
                <h3 className="mt-4 font-bold text-slate-900">
                  Customer First
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  Shopping made simple.
                </p>
              </div>

              <div className="rounded-2xl bg-white p-6 shadow-sm">
                <ShieldCheck size={32} className="text-blue-600" />
                <h3 className="mt-4 font-bold text-slate-900">
                  Reliable Service
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  A trusted shopping experience.
                </p>
              </div>

              <div className="rounded-2xl bg-white p-6 shadow-sm">
                <Truck size={32} className="text-orange-500" />
                <h3 className="mt-4 font-bold text-slate-900">
                  Easy Delivery
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  Convenience at your doorstep.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="bg-slate-50 px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <p className="font-semibold text-emerald-600">
              Our Purpose
            </p>
            <h2 className="mt-3 text-3xl font-extrabold text-slate-900 sm:text-4xl">
              What Drives GreenBasket
            </h2>
            <p className="mt-4 leading-7 text-slate-500">
              Our mission and vision guide every decision we make.
            </p>
          </div>

          <div className="grid gap-7 md:grid-cols-2">
            <div className="rounded-3xl bg-white p-8 shadow-sm transition hover:-translate-y-1 hover:shadow-xl sm:p-10">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600">
                <Target size={30} />
              </div>

              <h3 className="mt-6 text-2xl font-extrabold text-slate-900">
                Our Mission
              </h3>

              <p className="mt-4 leading-8 text-slate-600">
                To simplify grocery shopping by connecting customers
                with local stores through a convenient digital
                marketplace, making quality products easier to
                discover and purchase.
              </p>
            </div>

            <div className="rounded-3xl bg-emerald-700 p-8 text-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl sm:p-10">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15 text-emerald-100">
                <Eye size={30} />
              </div>

              <h3 className="mt-6 text-2xl font-extrabold">
                Our Vision
              </h3>

              <p className="mt-4 leading-8 text-emerald-50">
                To build a connected grocery ecosystem where customers
                enjoy a seamless shopping experience and local
                businesses can grow through digital opportunities.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <p className="font-semibold text-emerald-600">
              What We Believe In
            </p>
            <h2 className="mt-3 text-3xl font-extrabold text-slate-900 sm:text-4xl">
              Our Core Values
            </h2>
            <p className="mt-4 leading-7 text-slate-500">
              The principles that shape the GreenBasket experience.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((value) => {
              const Icon = value.icon;

              return (
                <div
                  key={value.title}
                  className="rounded-2xl border border-slate-100 bg-white p-7 shadow-sm transition duration-300 hover:-translate-y-2 hover:border-emerald-200 hover:shadow-xl"
                >
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                    <Icon size={28} />
                  </div>

                  <h3 className="mt-6 text-lg font-bold text-slate-900">
                    {value.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-slate-500">
                    {value.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="bg-slate-50 px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <p className="font-semibold text-emerald-600">
              The GreenBasket Difference
            </p>
            <h2 className="mt-3 text-3xl font-extrabold text-slate-900 sm:text-4xl">
              Why Choose GreenBasket?
            </h2>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {benefits.map((benefit) => {
              const Icon = benefit.icon;

              return (
                <div
                  key={benefit.title}
                  className="rounded-2xl bg-white p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                >
                  <Icon
                    size={32}
                    className="text-emerald-600"
                  />

                  <h3 className="mt-5 font-bold text-slate-900">
                    {benefit.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-slate-500">
                    {benefit.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-linear-to-r from-emerald-700 to-teal-600 px-4 py-16 text-center text-white sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl">
          <ShoppingBasket
            size={48}
            className="mx-auto text-emerald-200"
          />

          <h2 className="mt-6 text-3xl font-extrabold sm:text-4xl">
            Ready to Shop Smarter?
          </h2>

          <p className="mt-4 leading-7 text-emerald-50">
            Discover everyday essentials and enjoy a more convenient
            grocery shopping experience with GreenBasket.
          </p>

          <Link
            href="/shop"
            className="mt-8 inline-flex items-center gap-2 rounded-xl bg-white px-7 py-3.5 font-bold text-emerald-700 transition hover:-translate-y-1 hover:bg-emerald-50"
          >
            Start Shopping
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    </main>
  );
}

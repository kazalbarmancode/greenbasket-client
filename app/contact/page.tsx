
import Link from "next/link";
import {
  Mail,
  Phone,
  MapPin,
  Clock,
  MessageCircle,
  Send,
  Headphones,
  ArrowRight,
  ShoppingBasket,
  HelpCircle,
} from "lucide-react";

const contactInfo = [
  {
    icon: Mail,
    title: "Email Us",
    value: "support@greenbasket.com",
    description: "Send us an email anytime.",
    href: "mailto:support@greenbasket.com",
  },
  {
    icon: Phone,
    title: "Call Us",
    value: "+880 1614 173598",
    description: "Available during business hours.",
    href: "tel:+8801614173598",
  },
  {
    icon: MapPin,
    title: "Our Location",
    value: "Dhaka, Bangladesh",
    description: "Serving customers across Bangladesh.",
    href: null,
  },
  {
    icon: Clock,
    title: "Working Hours",
    value: "Saturday – Thursday",
    description: "9:00 AM – 8:00 PM",
    href: null,
  },
];

const faqs = [
  {
    question: "How can I place an order?",
    answer:
      "Browse our products, add your favorites to the cart, and complete checkout to place your order.",
  },
  {
    question: "How can I track my order?",
    answer:
      "Sign in to your account and visit the My Orders section to view your order status.",
  },
  {
    question: "What payment methods are available?",
    answer:
      "Available payment methods are displayed during checkout. You can choose from the supported options.",
  },
  {
    question: "How can I become a store manager?",
    answer:
      "Sign in to your customer account and submit a store manager application from your dashboard.",
  },
];

export default function ContactPage() {
  return (
    <main className="min-h-screen bg-slate-50">
      {/* Hero */}
      <section className="relative overflow-hidden bg-linear-to-br from-emerald-800 via-emerald-700 to-teal-600 px-4 py-20 text-white sm:px-6 lg:px-8">
        <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -bottom-24 -left-20 h-80 w-80 rounded-full bg-emerald-300/10 blur-3xl" />

        <div className="relative mx-auto max-w-7xl text-center">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold">
            <MessageCircle size={17} />
            We do Love to Hear From You
          </div>

          <h1 className="text-4xl font-extrabold sm:text-5xl lg:text-6xl">
            Get in Touch
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-emerald-50 sm:text-lg">
            Have a question, suggestion, or need help with your order?
            Our team is here to help make your GreenBasket experience
            better.
          </p>
        </div>
      </section>

      {/* Contact Information */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-10 text-center">
          <p className="font-semibold text-emerald-600">
            Contact Information
          </p>

          <h2 className="mt-3 text-3xl font-extrabold text-slate-900">
            We are Here to Help
          </h2>

          <p className="mt-3 text-slate-500">
            Choose your preferred way to reach our support team.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {contactInfo.map((item) => {
            const Icon = item.icon;

            const content = (
              <div className="h-full rounded-2xl border border-slate-100 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-lg">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                  <Icon size={24} />
                </div>

                <h3 className="mt-5 font-bold text-slate-900">
                  {item.title}
                </h3>

                <p className="mt-2 wrap-break-word font-semibold text-emerald-700">
                  {item.value}
                </p>

                <p className="mt-2 text-sm text-slate-500">
                  {item.description}
                </p>
              </div>
            );

            return item.href ? (
              <a
                key={item.title}
                href={item.href}
                className="block"
              >
                {content}
              </a>
            ) : (
              <div key={item.title}>{content}</div>
            );
          })}
        </div>
      </section>

      {/* Contact Form */}
      <section className="px-4 pb-16 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-7xl overflow-hidden rounded-3xl bg-white shadow-sm lg:grid-cols-5">
          {/* Left Information */}
          <div className="relative overflow-hidden bg-emerald-700 p-8 text-white sm:p-10 lg:col-span-2">
            <div className="absolute -bottom-16 -right-16 h-64 w-64 rounded-full bg-white/10" />

            <div className="relative">
              <Headphones size={42} className="text-emerald-200" />

              <h2 className="mt-8 text-3xl font-extrabold">
                Lets Talk!
              </h2>

              <p className="mt-4 leading-8 text-emerald-50">
                We value your feedback. Whether you have questions
                about products, orders, payments, or partnerships,
                feel free to contact us.
              </p>

              <div className="mt-10 space-y-5">
                <div className="flex items-center gap-3">
                  <Mail size={20} className="shrink-0 text-emerald-200" />
                  <span className="text-sm">
                    support@greenbasket.com
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <MapPin size={20} className="shrink-0 text-emerald-200" />
                  <span className="text-sm">
                    Dhaka, Bangladesh
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <Clock size={20} className="shrink-0 text-emerald-200" />
                  <span className="text-sm">
                    9:00 AM – 8:00 PM
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Form */}
          <div className="p-8 sm:p-10 lg:col-span-3">
            <div className="mb-8">
              <h2 className="text-2xl font-extrabold text-slate-900">
                Send Us a Message
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Fill out the form below and let us know how we can help.
              </p>
            </div>

            <form
              action="mailto:support@greenbasket.com"
              method="POST"
              encType="text/plain"
              className="space-y-5"
            >
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="name"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Full Name
                  </label>

                  <input
                    id="name"
                    name="Name"
                    type="text"
                    placeholder="Enter your name"
                    required
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                  />
                </div>

                <div>
                  <label
                    htmlFor="email"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Email Address
                  </label>

                  <input
                    id="email"
                    name="Email"
                    type="email"
                    placeholder="you@example.com"
                    required
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="subject"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Subject
                </label>

                <input
                  id="subject"
                  name="Subject"
                  type="text"
                  placeholder="What is this regarding?"
                  required
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                />
              </div>

              <div>
                <label
                  htmlFor="message"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Your Message
                </label>

                <textarea
                  id="message"
                  name="Message"
                  rows={5}
                  placeholder="Write your message here..."
                  required
                  className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                />
              </div>

              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3.5 font-bold text-white transition hover:bg-emerald-700 sm:w-auto"
              >
                Send Message
                <Send size={17} />
              </button>

              <p className="text-xs leading-5 text-slate-400">
                This form opens your default email application.
                A server-connected contact form can be added later.
              </p>
            </form>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-white px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl">
          <div className="mb-10 text-center">
            <HelpCircle
              size={36}
              className="mx-auto text-emerald-600"
            />

            <h2 className="mt-4 text-3xl font-extrabold text-slate-900">
              Frequently Asked Questions
            </h2>

            <p className="mt-3 text-slate-500">
              Quick answers to common questions.
            </p>
          </div>

          <div className="space-y-4">
            {faqs.map((faq) => (
              <details
                key={faq.question}
                className="group rounded-2xl border border-slate-200 bg-slate-50 p-5"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-bold text-slate-800">
                  {faq.question}

                  <ArrowRight
                    size={18}
                    className="shrink-0 text-emerald-600 transition-transform group-open:rotate-90"
                  />
                </summary>

                <p className="mt-4 border-t border-slate-200 pt-4 text-sm leading-7 text-slate-600">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="bg-emerald-50 px-4 py-16 text-center sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl">
          <ShoppingBasket
            size={44}
            className="mx-auto text-emerald-600"
          />

          <h2 className="mt-5 text-3xl font-extrabold text-slate-900">
            Ready to Shop with GreenBasket?
          </h2>

          <p className="mt-4 text-slate-600">
            Explore fresh groceries and enjoy a convenient shopping experience.
          </p>

          <Link
            href="/shop"
            className="mt-7 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-7 py-3.5 font-bold text-white transition hover:bg-emerald-700"
          >
            Start Shopping
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    </main>
  );
}

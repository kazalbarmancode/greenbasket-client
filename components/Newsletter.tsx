
"use client";

import { useState } from "react";
import { ArrowRight, CheckCircle } from "lucide-react";

export default function Newsletter() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!email.trim()) return;

    // TODO: Connect newsletter subscription API
    setSubscribed(true);
    setEmail("");
  };

  return (
    <div className="mt-14 rounded-2xl border border-white/10 bg-white/5 p-6 md:flex md:items-center md:justify-between md:p-8">
      <div className="mb-5 md:mb-0">
        <h3 className="text-xl font-bold text-white">
          Get Fresh Updates!
        </h3>

        <p className="mt-2 text-sm text-green-100/70">
          Subscribe to receive special offers and grocery updates.
        </p>
      </div>

      <div className="w-full max-w-md">
        {subscribed ? (
          <p className="flex items-center gap-2 rounded-lg bg-green-500/15 p-3 text-sm text-lime-300">
            <CheckCircle size={18} />
            Thank you for subscribing!
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="flex gap-2">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              className="min-w-0 flex-1 rounded-lg border border-white/10 bg-white px-4 py-3 text-sm text-gray-900 outline-none placeholder:text-gray-400 focus:ring-2 focus:ring-lime-400"
            />

            <button
              type="submit"
              className="flex shrink-0 items-center gap-2 rounded-lg bg-lime-500 px-4 py-3 text-sm font-semibold text-green-950 transition hover:bg-lime-400"
            >
              Subscribe
              <ArrowRight size={17} />
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

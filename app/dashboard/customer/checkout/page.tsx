
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import toast from "react-hot-toast";

import { useJwt } from "@/providers/JwtProvider";
import { apiFetch } from "@/lib/api-fetch";

import {
  ArrowLeft,
  ShoppingBag,
  MapPin,
  Phone,
  User,
  Loader2,
  CheckCircle2,
  Package,
  Truck,
  CreditCard,
  AlertCircle,
  PackageX,
} from "lucide-react";

const DELIVERY_CHARGE = 60;

const CART_URL = "/dashboard/customer/cart";
const CHECKOUT_URL = "/dashboard/customer/checkout";
const LOGIN_URL = "/signIn";

interface CartItem {
  productId: string;
  name: string;
  slug?: string;
  image?: string;
  unit?: string;
  price: number;
  discountPrice: number | null;
  stock: number;
  quantity: number;
  itemSubtotal: number;
  itemDiscount: number;
  itemTotal: number;
  availability: boolean;
}

interface CartData {
  items: CartItem[];
  totalItems: number;
  subtotal: number;
  totalDiscount: number;
  totalAmount: number;
}

interface CreatedOrder {
  orderNumber: string;
  totalAmount: number;
}

interface ShippingAddress {
  fullName: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
}

type PaymentMethod = "cod" | "stripe";

function formatPrice(amount: number) {
  return `৳${Number(amount || 0).toFixed(2)}`;
}

function getLoginUrl() {
  return `${LOGIN_URL}?callbackURL=${encodeURIComponent(CHECKOUT_URL)}`;
}

function normalizeCart(data: CartData): CartData {
  return {
    ...data,
    items: data.items.map((item) => ({
      ...item,
      price: Number(item.price) || 0,
      discountPrice:
        item.discountPrice == null
          ? null
          : Number(item.discountPrice),
      quantity: Number(item.quantity) || 0,
      stock: Math.max(0, Number(item.stock) || 0),
      itemSubtotal: Number(item.itemSubtotal) || 0,
      itemDiscount: Number(item.itemDiscount) || 0,
      itemTotal: Number(item.itemTotal) || 0,
      availability: item.availability === true,
    })),
    totalItems: Number(data.totalItems) || 0,
    subtotal: Number(data.subtotal) || 0,
    totalDiscount: Number(data.totalDiscount) || 0,
    totalAmount: Number(data.totalAmount) || 0,
  };
}

export default function CheckoutPage() {
  const router = useRouter();

  const {
    accessToken,
    isTokenLoading,
    refreshAccessToken,
  } = useJwt();

  const [cart, setCart] = useState<CartData | null>(null);
  const [loading, setLoading] = useState(true);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [error, setError] = useState("");
  const [createdOrders, setCreatedOrders] = useState<CreatedOrder[]>([]);

  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>("cod");

  const [shippingAddress, setShippingAddress] =
    useState<ShippingAddress>({
      fullName: "",
      phone: "",
      address: "",
      city: "",
      postalCode: "",
    });

  // Fetch cart with token refresh support
  useEffect(() => {
    if (isTokenLoading) return;

    if (!accessToken) {
      router.replace(getLoginUrl());
      return;
    }

    const controller = new AbortController();

    const fetchCart = async () => {
      try {
        setError("");

        let token = accessToken;

        let response = await apiFetch("/api/cart", {
          method: "GET",
          accessToken: token,
          cache: "no-store",
          signal: controller.signal,
        });

        let result = await response.json();

        if (response.status === 401) {
          const newToken = await refreshAccessToken();

          if (!newToken) {
            router.replace(getLoginUrl());
            return;
          }

          token = newToken;

          response = await apiFetch("/api/cart", {
            method: "GET",
            accessToken: token,
            cache: "no-store",
            signal: controller.signal,
          });

          result = await response.json();
        }

        if (response.status === 401) {
          router.replace(getLoginUrl());
          return;
        }

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Failed to load cart."
          );
        }

        const cartData = result.data as CartData;

        if (!cartData?.items?.length) {
          router.replace(CART_URL);
          return;
        }

        setCart(normalizeCart(cartData));
      } catch (err) {
        if (
          err instanceof Error &&
          err.name === "AbortError"
        ) {
          return;
        }

        const message =
          err instanceof Error
            ? err.message
            : "Something went wrong.";

        setError(message);
        toast.error(message);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    void fetchCart();

    return () => controller.abort();
  }, [
    accessToken,
    isTokenLoading,
    refreshAccessToken,
    router,
  ]);

  // Check stock availability
  const unavailableItems =
    cart?.items.filter(
      (item) =>
        item.availability !== true ||
        item.stock <= 0 ||
        item.quantity > item.stock
    ) || [];

  const canPlaceOrder =
    !!cart &&
    cart.items.length > 0 &&
    unavailableItems.length === 0 &&
    !placingOrder;

  // Shipping input handler
  const handleChange = (
    field: keyof ShippingAddress,
    value: string
  ) => {
    setShippingAddress((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  // Place order / Stripe checkout
  const handlePlaceOrder = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!cart || cart.items.length === 0) {
      toast.error("Your cart is empty.");
      router.push(CART_URL);
      return;
    }

    if (unavailableItems.length > 0) {
      toast.error(
        "Please update your cart according to available stock."
      );
      return;
    }

    if (!accessToken) {
      router.push(getLoginUrl());
      return;
    }

    if (
      !shippingAddress.fullName.trim() ||
      !shippingAddress.phone.trim() ||
      !shippingAddress.address.trim() ||
      !shippingAddress.city.trim()
    ) {
      toast.error("Please complete all required delivery fields.");
      return;
    }

    try {
      setPlacingOrder(true);
      setError("");

      const sendOrderRequest = async (token: string) => {
        return apiFetch("/api/orders/checkout", {
          method: "POST",
          accessToken: token,
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            paymentMethod,
            shippingAddress: {
              fullName: shippingAddress.fullName.trim(),
              phone: shippingAddress.phone.trim(),
              address: shippingAddress.address.trim(),
              city: shippingAddress.city.trim(),
              postalCode: shippingAddress.postalCode.trim(),
            },
          }),
        });
      };

      let response = await sendOrderRequest(accessToken);
      let result = await response.json();

      // Refresh expired token and retry once
      if (response.status === 401) {
        const newToken = await refreshAccessToken();

        if (!newToken) {
          router.push(getLoginUrl());
          return;
        }

        response = await sendOrderRequest(newToken);
        result = await response.json();
      }

      if (response.status === 401) {
        router.push(getLoginUrl());
        return;
      }

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to place order."
        );
      }

      // Stripe online payment
      if (paymentMethod === "stripe") {
        const checkoutUrl = result.data?.checkoutUrl;

        if (!checkoutUrl) {
          throw new Error(
            "Stripe checkout URL was not returned."
          );
        }

        toast.success("Redirecting to secure payment...");

        window.location.assign(checkoutUrl);
        return;
      }

      // Cash on Delivery
      const orders: CreatedOrder[] = result.data;

      if (!Array.isArray(orders) || orders.length === 0) {
        throw new Error(
          "Order was created, but no order data was returned."
        );
      }

      setCreatedOrders(orders);

      window.dispatchEvent(new Event("cart-updated"));

      toast.success(
        "Your order has been placed successfully!"
      );
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Order placement failed.";

      setError(message);
      toast.error(message);
    } finally {
      setPlacingOrder(false);
    }
  };

  // Loading screen
  if (loading || isTokenLoading) {
    return (
      <main className="flex min-h-[65vh] items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <Loader2
            className="animate-spin text-emerald-600"
            size={38}
          />
          <p className="text-sm font-medium text-slate-500">
            Preparing your checkout...
          </p>
        </div>
      </main>
    );
  }

  // COD success screen
  if (createdOrders.length > 0) {
    const totalCOD = createdOrders.reduce(
      (sum, order) =>
        sum + Number(order.totalAmount || 0),
      0
    );

    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-slate-50 px-4 py-16">
        <div className="w-full max-w-xl rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50">
            <CheckCircle2
              size={45}
              className="text-emerald-600"
            />
          </div>

          <h1 className="mt-6 text-3xl font-extrabold text-slate-900">
            Order Placed Successfully!
          </h1>

          <p className="mt-3 text-slate-500">
            Thank you for shopping with GreenBasket.
            Your order has been received.
          </p>

          <div className="mt-7 rounded-2xl bg-slate-50 p-5 text-left">
            <h2 className="mb-4 font-bold text-slate-800">
              Order Information
            </h2>

            {createdOrders.map((order) => (
              <div
                key={order.orderNumber}
                className="mb-3 flex justify-between gap-3 text-sm"
              >
                <span className="font-medium text-slate-600">
                  {order.orderNumber}
                </span>

                <span className="font-bold text-slate-900">
                  {formatPrice(order.totalAmount)}
                </span>
              </div>
            ))}

            <div className="mt-4 flex justify-between border-t border-slate-200 pt-4 font-bold">
              <span>Total COD Amount</span>

              <span className="text-emerald-600">
                {formatPrice(totalCOD)}
              </span>
            </div>

            <p className="mt-3 text-xs text-slate-500">
              Payment method: Cash on Delivery
            </p>
          </div>

          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/shop"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-7 py-3 font-bold text-white transition hover:bg-emerald-700"
            >
              <ShoppingBag size={19} />
              Continue Shopping
            </Link>

            <Link
              href="/dashboard/customer/my-orders"
              className="inline-flex items-center justify-center rounded-xl border border-slate-200 px-7 py-3 font-bold text-slate-700 transition hover:bg-slate-50"
            >
              View My Orders
            </Link>
          </div>
        </div>
      </main>
    );
  }

  // Cart loading error
  if (!cart) {
    return (
      <main className="mx-auto flex min-h-[60vh] max-w-3xl items-center justify-center px-4">
        <div className="w-full rounded-2xl border border-red-100 bg-white p-8 text-center shadow-sm">
          <AlertCircle
            size={42}
            className="mx-auto text-red-500"
          />

          <h2 className="mt-4 text-xl font-bold text-slate-900">
            Unable to load checkout
          </h2>

          <p className="mt-2 text-sm text-red-600">
            {error || "Unable to load your cart."}
          </p>

          <Link
            href={CART_URL}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 font-semibold text-white"
          >
            <ArrowLeft size={18} />
            Back to Cart
          </Link>
        </div>
      </main>
    );
  }

  const estimatedTotal =
    cart.subtotal -
    cart.totalDiscount +
    DELIVERY_CHARGE;

  return (
    <main className="min-h-screen bg-slate-50 py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Back to Cart */}
        <Link
          href={CART_URL}
          className="mb-7 inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition hover:text-emerald-600"
        >
          <ArrowLeft size={17} />
          Back to Cart
        </Link>

        {/* Heading */}
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-slate-900">
            Checkout
          </h1>

          <p className="mt-2 text-slate-500">
            Complete your delivery information to place your order.
          </p>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
            {error}
          </div>
        )}

        {/* Stock warning */}
        {unavailableItems.length > 0 && (
          <div className="mb-6 flex gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
            <PackageX
              size={22}
              className="shrink-0 text-amber-600"
            />

            <div>
              <h3 className="font-bold text-amber-900">
                Stock availability issue
              </h3>

              <p className="mt-1 text-sm text-amber-800">
                কিছু product-এর quantity available stock-এর
                চেয়ে বেশি অথবা product out of stock।
                Order করার আগে Cart ঠিক করুন।
              </p>

              <Link
                href={CART_URL}
                className="mt-2 inline-block text-sm font-bold text-amber-900 underline"
              >
                Update Cart
              </Link>
            </div>
          </div>
        )}

        <form
          onSubmit={handlePlaceOrder}
          className="grid gap-8 lg:grid-cols-[1fr_390px]"
        >
          {/* Left column */}
          <div className="space-y-7">
            {/* Shipping information */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <div className="mb-6 flex items-center gap-3">
                <div className="rounded-xl bg-emerald-50 p-3">
                  <MapPin
                    className="text-emerald-600"
                    size={23}
                  />
                </div>

                <div>
                  <h2 className="text-xl font-bold text-slate-900">
                    Shipping Information
                  </h2>

                  <p className="text-sm text-slate-500">
                    Where should we deliver your groceries?
                  </p>
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                {/* Full name */}
                <div className="sm:col-span-2">
                  <label
                    htmlFor="fullName"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Full Name *
                  </label>

                  <div className="relative">
                    <User
                      size={18}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                      id="fullName"
                      type="text"
                      required
                      maxLength={100}
                      value={shippingAddress.fullName}
                      onChange={(e) =>
                        handleChange("fullName", e.target.value)
                      }
                      placeholder="Enter your full name"
                      className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                    />
                  </div>
                </div>

                {/* Phone */}
                <div className="sm:col-span-2">
                  <label
                    htmlFor="phone"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Phone Number *
                  </label>

                  <div className="relative">
                    <Phone
                      size={18}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                      id="phone"
                      type="tel"
                      required
                      maxLength={20}
                      value={shippingAddress.phone}
                      onChange={(e) =>
                        handleChange("phone", e.target.value)
                      }
                      placeholder="01XXXXXXXXX"
                      className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                    />
                  </div>
                </div>

                {/* Address */}
                <div className="sm:col-span-2">
                  <label
                    htmlFor="address"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Full Address *
                  </label>

                  <textarea
                    id="address"
                    required
                    rows={3}
                    maxLength={500}
                    value={shippingAddress.address}
                    onChange={(e) =>
                      handleChange("address", e.target.value)
                    }
                    placeholder="House, Road, Area, etc."
                    className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                  />
                </div>

                {/* City */}
                <div>
                  <label
                    htmlFor="city"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    City *
                  </label>

                  <input
                    id="city"
                    type="text"
                    required
                    maxLength={100}
                    value={shippingAddress.city}
                    onChange={(e) =>
                      handleChange("city", e.target.value)
                    }
                    placeholder="Your city"
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                  />
                </div>

                {/* Postal code */}
                <div>
                  <label
                    htmlFor="postalCode"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Postal Code
                  </label>

                  <input
                    id="postalCode"
                    type="text"
                    maxLength={20}
                    value={shippingAddress.postalCode}
                    onChange={(e) =>
                      handleChange("postalCode", e.target.value)
                    }
                    placeholder="Postal code"
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                  />
                </div>
              </div>
            </section>

            {/* Payment method */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <h2 className="text-xl font-bold text-slate-900">
                Payment Method
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Choose how you want to pay for your groceries.
              </p>

              <div className="mt-5 space-y-4">
                {/* COD */}
                <button
                  type="button"
                  onClick={() => setPaymentMethod("cod")}
                  aria-pressed={paymentMethod === "cod"}
                  className={`flex w-full items-center gap-4 rounded-xl border-2 p-5 text-left transition ${
                    paymentMethod === "cod"
                      ? "border-emerald-500 bg-emerald-50"
                      : "border-slate-200 hover:border-emerald-300"
                  }`}
                >
                  <div className="rounded-xl bg-white p-3">
                    <Truck
                      size={25}
                      className="text-emerald-600"
                    />
                  </div>

                  <div className="flex-1">
                    <h3 className="font-bold text-slate-900">
                      Cash on Delivery
                    </h3>

                    <p className="mt-1 text-sm text-slate-600">
                      Pay when your groceries arrive.
                    </p>
                  </div>

                  {paymentMethod === "cod" && (
                    <CheckCircle2
                      size={22}
                      className="text-emerald-600"
                    />
                  )}
                </button>

                {/* Stripe */}
                <button
                  type="button"
                  onClick={() => setPaymentMethod("stripe")}
                  aria-pressed={paymentMethod === "stripe"}
                  className={`flex w-full items-center gap-4 rounded-xl border-2 p-5 text-left transition ${
                    paymentMethod === "stripe"
                      ? "border-emerald-500 bg-emerald-50"
                      : "border-slate-200 hover:border-emerald-300"
                  }`}
                >
                  <div className="rounded-xl bg-white p-3">
                    <CreditCard
                      size={25}
                      className="text-blue-600"
                    />
                  </div>

                  <div className="flex-1">
                    <h3 className="font-bold text-slate-900">
                      Online Payment
                    </h3>

                    <p className="mt-1 text-sm text-slate-600">
                      Pay securely using Stripe Checkout.
                    </p>

                    <p className="mt-1 text-xs font-medium text-blue-600">
                      Secure online payment
                    </p>
                  </div>

                  {paymentMethod === "stripe" && (
                    <CheckCircle2
                      size={22}
                      className="text-emerald-600"
                    />
                  )}
                </button>
              </div>
            </section>
          </div>

          {/* Right column */}
          <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:sticky lg:top-24">
            <div className="flex items-center gap-2">
              <Package
                size={21}
                className="text-emerald-600"
              />

              <h2 className="text-xl font-bold text-slate-900">
                Your Order
              </h2>
            </div>

            <p className="mt-2 text-sm text-slate-500">
              {cart.totalItems} item(s) in your cart
            </p>

            {/* Cart items */}
            <div className="mt-6 max-h-72 space-y-4 overflow-y-auto">
              {cart.items.map((item) => {
                const unitPrice =
                  item.discountPrice != null &&
                  item.discountPrice < item.price
                    ? item.discountPrice
                    : item.price;

                const isUnavailable =
                  item.availability !== true ||
                  item.stock <= 0 ||
                  item.quantity > item.stock;

                return (
                  <div
                    key={item.productId}
                    className="flex items-center gap-3"
                  >
                    <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                      {item.image ? (
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          sizes="64px"
                          className="object-cover"
                          unoptimized
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center">
                          <ShoppingBag className="text-slate-300" />
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-1 text-sm font-semibold text-slate-800">
                        {item.name}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        Qty: {item.quantity} × {formatPrice(unitPrice)}
                      </p>

                      {isUnavailable && (
                        <p className="mt-1 text-xs font-semibold text-red-600">
                          Stock unavailable
                        </p>
                      )}
                    </div>

                    <span className="text-sm font-bold text-slate-800">
                      {formatPrice(item.itemTotal)}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Price summary */}
            <div className="mt-6 space-y-4 border-t border-slate-200 pt-5 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span>{formatPrice(cart.subtotal)}</span>
              </div>

              <div className="flex justify-between text-emerald-600">
                <span>Discount</span>
                <span>
                  -{formatPrice(cart.totalDiscount)}
                </span>
              </div>

              <div className="flex justify-between text-slate-600">
                <span>Estimated Delivery</span>
                <span>
                  {formatPrice(DELIVERY_CHARGE)} / store
                </span>
              </div>

              <div className="flex justify-between border-t border-slate-200 pt-4 text-lg font-extrabold text-slate-900">
                <span>Estimated Total</span>

                <span className="text-emerald-600">
                  {formatPrice(estimatedTotal)}
                </span>
              </div>

              <p className="text-xs text-slate-500">
                Delivery is charged per store. The final amount
                is calculated by the server when you place your order.
              </p>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={!canPlaceOrder}
              className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-4 font-bold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              {placingOrder ? (
                <>
                  <Loader2
                    size={20}
                    className="animate-spin"
                  />
                  Processing...
                </>
              ) : (
                <>
                  {paymentMethod === "stripe"
                    ? "Pay Now"
                    : "Place Order"}

                  {paymentMethod === "stripe" ? (
                    <CreditCard size={19} />
                  ) : (
                    <ShoppingBag size={19} />
                  )}
                </>
              )}
            </button>

            {!canPlaceOrder && unavailableItems.length > 0 && (
              <p className="mt-3 text-center text-xs text-red-600">
                Please update unavailable products in your cart.
              </p>
            )}

            <p className="mt-4 text-center text-xs text-slate-400">
              Your order will be processed securely.
            </p>
          </aside>
        </form>
      </div>
    </main>
  );
}

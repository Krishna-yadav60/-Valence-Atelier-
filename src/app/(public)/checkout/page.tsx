"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { parsePhoneNumberFromString } from "libphonenumber-js";
import {
  AlertTriangle,
  CheckCircle2,
  CreditCard,
  Lock,
  Printer,
  RotateCcw,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { CountrySelector } from "@/components/i18n/CountrySelector";
import { useLocaleCurrency } from "@/components/i18n/LocaleCurrencyContext";
import { trackGa4Event } from "@/lib/analytics/ga4";
import { findCountryByAlpha2, type Country195Record } from "@/lib/constants/countries-195";
import { formatInr } from "@/lib/constants/currency-config";
import {
  PAYMENT_PACKAGES,
  RAZORPAY_SUPPORTED_CURRENCIES,
  STRIPE_SUPPORTED_CURRENCIES,
} from "@/lib/constants/pricing";
import { formatCurrencyAmount } from "@/lib/engines/fx";

interface CreatedOrderState {
  orderId: string;
  orderCode: string;
  packageName: string;
  baseAmountInr: number;
  transactionCurrency: string;
  transactionAmount: number;
  exchangeRate: number;
  rateDate?: string | null;
  currencyFallbackReason?: string | null;
  gateway: "razorpay" | "stripe";
  gatewayMode: string;
  gatewayOrderId: string;
  checkoutUrl?: string | null;
  sandboxTestToken?: string;
}

interface VerifiedReceiptState {
  status: "paid" | "failed" | "cancelled";
  orderCode: string;
  receiptCode: string;
  baseAmountInr: number;
  transactionCurrency: string;
  transactionAmount: number;
  gatewayMode: string;
  duplicatePrevented?: boolean;
  paidAt?: string;
}

function CheckoutInner() {
  const searchParams = useSearchParams();
  const {
    country: ctxCountry,
    currencyCode: ctxCurrency,
    setCountryAndCurrency,
    formatFromInr,
  } = useLocaleCurrency();

  const [packageId, setPackageId] = useState(PAYMENT_PACKAGES[0].id);
  const [gateway, setGateway] = useState<"razorpay" | "stripe">("razorpay");
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [countryAlpha2, setCountryAlpha2] = useState(ctxCountry.alpha2);
  const [phoneInput, setPhoneInput] = useState(`${ctxCountry.callingCode} `);
  const [chargeCurrency, setChargeCurrency] = useState(ctxCurrency);
  const [idempotencyKey, setIdempotencyKey] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [order, setOrder] = useState<CreatedOrderState | null>(null);
  const [receipt, setReceipt] = useState<VerifiedReceiptState | null>(null);

  useEffect(() => {
    setIdempotencyKey(
      `idem_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`
    );
  }, []);

  useEffect(() => {
    const pkgSlug = searchParams.get("package");
    if (pkgSlug) {
      const found = PAYMENT_PACKAGES.find(
        (p) => p.id === pkgSlug || p.slug === pkgSlug
      );
      if (found) setPackageId(found.id);
    }
  }, [searchParams]);

  const activePackage =
    PAYMENT_PACKAGES.find((p) => p.id === packageId) || PAYMENT_PACKAGES[0];
  const activeCountry = findCountryByAlpha2(countryAlpha2) || ctxCountry;
  const priceDisplay = formatFromInr(activePackage.baseAmountInr);

  const gatewaySupportsSelected =
    gateway === "razorpay"
      ? RAZORPAY_SUPPORTED_CURRENCIES.has(chargeCurrency.toUpperCase())
      : STRIPE_SUPPORTED_CURRENCIES.has(chargeCurrency.toUpperCase());

  const handleCountrySelect = (c: Country195Record) => {
    setCountryAlpha2(c.alpha2);
    setChargeCurrency(c.currencyCode);
    setPhoneInput(`${c.callingCode} `);
    setCountryAndCurrency(c.alpha2, c.currencyCode);
  };

  const handleCreateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const parsedPhone = parsePhoneNumberFromString(
      phoneInput,
      activeCountry.alpha2 as never
    );
    if (!parsedPhone || !parsedPhone.isValid()) {
      setError(
        `Enter a valid phone number for ${activeCountry.name} (starts with ${activeCountry.callingCode}).`
      );
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/payments/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          packageId: activePackage.id,
          customerName,
          customerEmail,
          customerPhone: parsedPhone.number,
          countryAlpha2: activeCountry.alpha2,
          requestedCurrency: chargeCurrency,
          gateway,
          idempotencyKey,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to create sandbox order.");
      } else {
        setOrder(data.order);
        trackGa4Event(
          "begin_checkout",
          {
            currency: data.order.transactionCurrency,
            value: data.order.transactionAmount,
            item_name: data.order.packageName,
          },
          data.order.orderCode
        );
      }
    } catch {
      setError("Network error while creating payment order.");
    } finally {
      setLoading(false);
    }
  };

  const handleSandboxOutcome = async (outcome: "authorize" | "fail" | "cancel") => {
    if (!order) return;
    setError("");
    setLoading(true);
    try {
      const simPaymentId =
        outcome === "authorize" ? `sim_pay_${order.orderCode}` : undefined;
      const res = await fetch("/api/payments/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: order.orderId,
          outcome,
          gatewayPaymentId: simPaymentId,
          signature: outcome === "authorize" ? order.sandboxTestToken : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Verification rejected.");
      } else {
        setReceipt(data);
        if (data.status === "paid") {
          trackGa4Event(
            "purchase",
            {
              transaction_id: data.receiptCode,
              currency: data.transactionCurrency,
              value: data.transactionAmount,
            },
            data.receiptCode
          );
        }
      }
    } catch {
      setError("Network error verifying payment outcome.");
    } finally {
      setLoading(false);
    }
  };

  const resetCheckout = () => {
    setOrder(null);
    setReceipt(null);
    setError("");
    setIdempotencyKey(
      `idem_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`
    );
  };

  return (
    <div className="bg-charcoal pt-28 pb-20 text-cream sm:pb-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-10">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-cream/15 pb-8">
          <div>
            <p className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-sage">
              <Lock className="h-3.5 w-3.5" /> Sandbox Checkout · Server-Verified INR Base
            </p>
            <h1 className="mt-3 font-display text-3xl font-extrabold tracking-editorial sm:text-5xl">
              Milestone &amp; Audit{" "}
              <span className="font-serif font-normal italic text-earth-light">
                Payment Portal
              </span>
            </h1>
          </div>
          <span className="border border-earth/60 bg-charcoal-deep px-3.5 py-2 font-mono text-[11px] uppercase tracking-wider text-earth-light">
            Sandbox Mode Active · Live Charges Disabled
          </span>
        </div>

        <div className="mt-6 border border-sage/35 bg-charcoal-deep p-4 text-xs leading-relaxed text-cream/85">
          <strong className="text-sage">Sandbox &amp; Pricing Transparency:</strong> All
          Valence Atelier packages are accounted permanently in{" "}
          <strong className="text-cream">INR (₹)</strong> and verified server-side. No real
          cards are charged in Sandbox Mode until gateway production credentials and manual
          launch approval are explicitly enabled.
        </div>

        {receipt ? (
          <div className="mt-10 border border-cream/20 bg-charcoal-deep p-7 sm:p-10">
            <div className="flex items-center gap-3">
              {receipt.status === "paid" ? (
                <CheckCircle2 className="h-7 w-7 text-sage" />
              ) : receipt.status === "cancelled" ? (
                <RotateCcw className="h-7 w-7 text-earth-light" />
              ) : (
                <XCircle className="h-7 w-7 text-red-400" />
              )}
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.2em] text-ash">
                  {receipt.status === "paid"
                    ? "Verified Sandbox Receipt"
                    : receipt.status === "cancelled"
                    ? "Checkout Cancelled"
                    : "Sandbox Transaction Failed"}
                </p>
                <h2 className="font-display text-2xl font-bold text-cream">
                  Receipt {receipt.receiptCode}
                </h2>
              </div>
            </div>

            <dl className="mt-6 grid gap-4 border-y border-cream/10 py-6 text-xs sm:grid-cols-3">
              <div>
                <dt className="font-mono uppercase text-ash">Order Code</dt>
                <dd className="mt-1 font-mono text-cream">{receipt.orderCode}</dd>
              </div>
              <div>
                <dt className="font-mono uppercase text-ash">Accounting Base (INR)</dt>
                <dd className="mt-1 font-mono text-sage">
                  {formatInr(receipt.baseAmountInr)}
                </dd>
              </div>
              <div>
                <dt className="font-mono uppercase text-ash">
                  Transaction Amount ({receipt.transactionCurrency})
                </dt>
                <dd className="mt-1 font-mono text-cream">
                  {formatCurrencyAmount(
                    receipt.transactionAmount,
                    receipt.transactionCurrency,
                    0
                  )}
                </dd>
              </div>
            </dl>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex min-h-[42px] items-center gap-2 border border-cream/25 px-5 py-2.5 font-mono text-xs uppercase tracking-wider text-cream hover:border-sage"
              >
                <Printer className="h-3.5 w-3.5" /> Print Receipt
              </button>
              <button
                type="button"
                onClick={resetCheckout}
                className="min-h-[42px] bg-sage px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-charcoal hover:bg-cream"
              >
                New Sandbox Checkout
              </button>
              <Link
                href="/contact"
                className="inline-flex min-h-[42px] items-center border border-earth/50 px-5 py-2.5 font-mono text-xs uppercase tracking-wider text-earth-light hover:bg-earth hover:text-cream"
              >
                Start Your Project
              </Link>
            </div>
          </div>
        ) : order ? (
          <div className="mt-10 border border-sage/45 bg-charcoal-deep p-7 sm:p-10">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-sage">
              Step 2 · Signature-Verified Sandbox Authorization
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold text-cream">
              Order {order.orderCode} ({order.gateway.toUpperCase()})
            </h2>
            <p className="mt-2 text-sm text-cream/80">{order.packageName}</p>

            {order.currencyFallbackReason && (
              <div className="mt-4 flex items-start gap-2 border border-earth/50 bg-charcoal p-3 text-xs text-earth-light">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{order.currencyFallbackReason}</span>
              </div>
            )}

            <div className="mt-6 grid gap-4 border-y border-cream/10 py-5 text-xs sm:grid-cols-3">
              <div>
                <span className="font-mono uppercase text-ash">Base Accounting (INR)</span>
                <p className="mt-1 font-display text-xl font-bold text-sage">
                  {formatInr(order.baseAmountInr)}
                </p>
              </div>
              <div>
                <span className="font-mono uppercase text-ash">
                  Payable Amount ({order.transactionCurrency})
                </span>
                <p className="mt-1 font-display text-xl font-bold text-cream">
                  {formatCurrencyAmount(
                    order.transactionAmount,
                    order.transactionCurrency,
                    0
                  )}
                </p>
              </div>
              <div>
                <span className="font-mono uppercase text-ash">Gateway Mode</span>
                <p className="mt-1 font-mono text-cream">{order.gatewayMode}</p>
              </div>
            </div>

            {order.checkoutUrl && (
              <div className="mt-5">
                <a
                  href={order.checkoutUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 bg-sage px-6 py-3 font-mono text-xs font-semibold uppercase tracking-wider text-charcoal hover:bg-cream"
                >
                  Open Stripe Test Session →
                </a>
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="mt-5 border border-red-500/50 bg-red-950/35 px-4 py-3 text-xs text-red-200"
              >
                {error}
              </div>
            )}

            <div className="mt-7 flex flex-wrap gap-3">
              <button
                type="button"
                disabled={loading || !order.sandboxTestToken}
                onClick={() => handleSandboxOutcome("authorize")}
                className="min-h-[44px] bg-sage px-6 py-3 font-mono text-xs font-semibold uppercase tracking-wider text-charcoal hover:bg-cream disabled:opacity-50"
              >
                Simulate Authorized Sandbox Payment
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => handleSandboxOutcome("fail")}
                className="min-h-[44px] border border-red-500/50 px-5 py-3 font-mono text-xs uppercase tracking-wider text-red-300 hover:bg-red-950/40"
              >
                Simulate Failed Payment
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => handleSandboxOutcome("cancel")}
                className="min-h-[44px] border border-cream/25 px-5 py-3 font-mono text-xs uppercase tracking-wider text-ash hover:text-cream"
              >
                Cancel Checkout
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleCreateOrder} className="mt-10 grid gap-8 lg:grid-cols-12">
            <div className="space-y-6 border border-cream/15 bg-charcoal-deep p-6 sm:p-8 lg:col-span-7">
              <h2 className="font-display text-xl font-bold">
                1. Select Milestone Package &amp; Client Details
              </h2>

              <div className="space-y-3">
                {PAYMENT_PACKAGES.map((pkg) => {
                  const selected = pkg.id === packageId;
                  const pDisplay = formatFromInr(pkg.baseAmountInr);
                  return (
                    <button
                      key={pkg.id}
                      type="button"
                      onClick={() => setPackageId(pkg.id)}
                      className={`flex w-full flex-col justify-between gap-2 border p-4 text-left transition-colors sm:flex-row sm:items-center ${
                        selected
                          ? "border-sage bg-sage/10"
                          : "border-cream/15 bg-charcoal hover:border-cream/35"
                      }`}
                    >
                      <div>
                        <p className="font-display text-base font-bold text-cream">
                          {pkg.name}
                        </p>
                        <p className="mt-1 text-xs text-ash">{pkg.description}</p>
                      </div>
                      <div className="shrink-0 text-left font-mono sm:text-right">
                        <span className="block text-sm font-semibold text-sage">
                          {pDisplay.baseInr}
                        </span>
                        {pDisplay.converted && (
                          <span className="block text-[11px] text-cream/75">
                            ≈ {pDisplay.converted}
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="checkout-name"
                    className="block font-mono text-xs uppercase tracking-wider text-ash"
                  >
                    Full Name *
                  </label>
                  <input
                    id="checkout-name"
                    required
                    minLength={2}
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Your Full Name"
                    className="mt-2 w-full border border-cream/20 bg-charcoal px-4 py-3 text-sm text-cream focus:border-sage focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="checkout-email"
                    className="block font-mono text-xs uppercase tracking-wider text-ash"
                  >
                    Billing Email *
                  </label>
                  <input
                    id="checkout-email"
                    required
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="mt-2 w-full border border-cream/20 bg-charcoal px-4 py-3 text-sm text-cream focus:border-sage focus:outline-none"
                  />
                </div>
              </div>

              <CountrySelector
                id="checkout-country"
                label="Billing Country (195 UN Countries) *"
                valueAlpha2={activeCountry.alpha2}
                onSelect={handleCountrySelect}
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="checkout-phone"
                    className="block font-mono text-xs uppercase tracking-wider text-ash"
                  >
                    Phone Number ({activeCountry.callingCode}) *
                  </label>
                  <input
                    id="checkout-phone"
                    required
                    type="tel"
                    value={phoneInput}
                    onChange={(e) => setPhoneInput(e.target.value)}
                    placeholder={`${activeCountry.callingCode} 98765 43210`}
                    className="mt-2 w-full border border-cream/20 bg-charcoal px-4 py-3 text-sm text-cream focus:border-sage focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="checkout-gateway"
                    className="block font-mono text-xs uppercase tracking-wider text-ash"
                  >
                    Payment Gateway (Sandbox)
                  </label>
                  <select
                    id="checkout-gateway"
                    value={gateway}
                    onChange={(e) =>
                      setGateway(e.target.value as "razorpay" | "stripe")
                    }
                    className="mt-2 w-full border border-cream/20 bg-charcoal px-4 py-3 text-sm text-cream focus:border-sage focus:outline-none"
                  >
                    <option value="razorpay">Razorpay Sandbox (India &amp; Global)</option>
                    <option value="stripe">Stripe Test Mode (International Cards)</option>
                  </select>
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="border border-red-500/50 bg-red-950/35 px-4 py-3 text-xs text-red-200"
                >
                  {error}
                </div>
              )}
            </div>

            <aside className="flex flex-col justify-between border border-earth/50 bg-charcoal-deep p-6 sm:p-8 lg:col-span-5">
              <div className="space-y-4">
                <p className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-sage">
                  <CreditCard className="h-3.5 w-3.5" /> Server-Calculated Summary
                </p>
                <h3 className="font-display text-xl font-bold text-cream">
                  {activePackage.name}
                </h3>
                <p className="text-xs leading-relaxed text-ash">
                  {activePackage.deliverableSummary}
                </p>

                <div className="space-y-2 border-y border-cream/10 py-4 text-xs">
                  <div className="flex justify-between">
                    <span className="text-ash">Permanent Base Price (INR)</span>
                    <span className="font-mono font-semibold text-sage">
                      {priceDisplay.baseInr}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-ash">Selected Display Currency</span>
                    <span className="font-mono text-cream">{chargeCurrency}</span>
                  </div>
                  {!priceDisplay.isInr && priceDisplay.converted && (
                    <div className="flex justify-between">
                      <span className="text-ash">Converted Equivalent</span>
                      <span className="font-mono text-cream">
                        {priceDisplay.converted}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-ash">Gateway Currency Support</span>
                    <span
                      className={`font-mono ${
                        gatewaySupportsSelected ? "text-sage" : "text-earth-light"
                      }`}
                    >
                      {gatewaySupportsSelected
                        ? `${chargeCurrency} Supported`
                        : `${chargeCurrency} Unsupported -> INR`}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-6 space-y-4">
                <p className="flex items-start gap-2 font-mono text-[11px] text-ash">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-sage" /> Amounts are
                  computed server-side from INR base rates and verified via HMAC signatures
                  before receipts issue.
                </p>
                <button
                  type="submit"
                  disabled={loading}
                  className="min-h-[46px] w-full bg-sage px-6 py-3.5 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-charcoal transition-colors hover:bg-cream disabled:opacity-50"
                >
                  {loading ? "Creating Sandbox Order..." : "Proceed to Sandbox Payment"}
                </button>
              </div>
            </aside>
          </form>
        )}
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="bg-charcoal pt-28 pb-20 text-center font-mono text-xs text-ash">
          Loading Sandbox Checkout...
        </div>
      }
    >
      <CheckoutInner />
    </Suspense>
  );
}

import crypto from "node:crypto";
import { findCountryByAlpha2 } from "@/lib/constants/countries-195";
import { DEFAULT_CURRENCY } from "@/lib/constants/currency-config";
import {
  PAYMENT_PACKAGES,
  RAZORPAY_SUPPORTED_CURRENCIES,
  STRIPE_SUPPORTED_CURRENCIES,
} from "@/lib/constants/pricing";
import type { DbClient } from "@/lib/db/client";
import { getLiveFxRates, roundCurrencyAmount } from "@/lib/engines/fx";

export type PaymentGateway = "razorpay" | "stripe";

function getSandboxSigningSecret(): string {
  const configured =
    process.env.RAZORPAY_KEY_SECRET?.trim() ||
    process.env.PAYMENT_SANDBOX_SECRET?.trim() ||
    process.env.AUTH_SECRET?.trim();
  if (configured && configured.length >= 16) return configured;
  const g = globalThis as unknown as { __vaPaymentSandboxSecret?: string };
  if (!g.__vaPaymentSandboxSecret) {
    g.__vaPaymentSandboxSecret = crypto.randomBytes(32).toString("hex");
  }
  return g.__vaPaymentSandboxSecret;
}

export function isLivePaymentsEnabled(): boolean {
  return process.env.PAYMENT_LIVE_APPROVED === "true" && process.env.PAYMENT_MODE === "live";
}

export function getGatewayCurrencySupport(
  gateway: PaymentGateway,
  currencyCode: string
): boolean {
  const upper = currencyCode.toUpperCase();
  return gateway === "razorpay"
    ? RAZORPAY_SUPPORTED_CURRENCIES.has(upper)
    : STRIPE_SUPPORTED_CURRENCIES.has(upper);
}

export function computeHmacSignature(payload: string, secret: string): string {
  return crypto.createHmac("sha256", secret).update(payload).digest("hex");
}

export function safeVerifySignature(
  payload: string,
  providedSignature: string,
  secret: string
): boolean {
  if (!providedSignature || !secret) return false;
  const expected = computeHmacSignature(payload, secret);
  const a = Buffer.from(expected, "hex");
  const b = Buffer.from(providedSignature.trim(), "hex");
  if (a.length !== b.length || a.length === 0) return false;
  return crypto.timingSafeEqual(a, b);
}

export async function createPaymentOrder(
  db: DbClient,
  input: {
    packageId: string;
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    countryAlpha2: string;
    requestedCurrency: string;
    gateway: PaymentGateway;
    idempotencyKey: string;
  }
) {
  const pkg = PAYMENT_PACKAGES.find((p) => p.id === input.packageId);
  if (!pkg) {
    throw new Error("Selected service package does not exist.");
  }

  // Enforce idempotency (prevent duplicate order creation on double-clicks / retries)
  const existing = await db.queryOne<{
    id: string;
    order_code: string;
    base_amount_inr: number;
    transaction_currency: string;
    transaction_amount: number;
    exchange_rate: number;
    gateway: string;
    gateway_mode: string;
    gateway_order_id: string;
    status: string;
  }>("SELECT * FROM payment_orders WHERE idempotency_key = $1 LIMIT 1", [
    input.idempotencyKey,
  ]);
  if (existing) {
    const gatewaySecret =
      existing.gateway === "razorpay" && process.env.RAZORPAY_KEY_SECRET?.trim()
        ? process.env.RAZORPAY_KEY_SECRET.trim()
        : getSandboxSigningSecret();
    return {
      orderId: existing.id,
      orderCode: existing.order_code,
      packageName: pkg.name,
      baseAmountInr: existing.base_amount_inr,
      transactionCurrency: existing.transaction_currency,
      transactionAmount: existing.transaction_amount,
      exchangeRate: existing.exchange_rate,
      gateway: existing.gateway as PaymentGateway,
      gatewayMode: existing.gateway_mode,
      gatewayOrderId: existing.gateway_order_id,
      status: existing.status,
      reusedExisting: true,
      // Sandbox helper signature token for simulated test completion when no live/test gateway secret SDK handles UI callback
      sandboxTestToken:
        existing.gateway_mode === "sandbox_simulation"
          ? computeHmacSignature(
              `${existing.gateway_order_id}|sim_pay_${existing.order_code}`,
              gatewaySecret
            )
          : undefined,
    };
  }

  const baseAmountInr = pkg.baseAmountInr;
  const requestedUpper = (input.requestedCurrency || DEFAULT_CURRENCY).toUpperCase();
  const fx = await getLiveFxRates(db);

  let transactionCurrency: string = DEFAULT_CURRENCY;
  let transactionAmount: number = baseAmountInr;
  let exchangeRate = 1;
  let currencyFallbackReason: string | null = null;

  if (requestedUpper !== DEFAULT_CURRENCY) {
    const gatewaySupports = getGatewayCurrencySupport(input.gateway, requestedUpper);
    const liveRate = fx.rates[requestedUpper];
    if (!gatewaySupports) {
      currencyFallbackReason = `${input.gateway} does not support ${requestedUpper}; charged in INR (₹) base currency.`;
    } else if (!fx.available || typeof liveRate !== "number" || liveRate <= 0) {
      currencyFallbackReason = `Live ${requestedUpper} rate unavailable; charged in INR (₹) base currency.`;
    } else {
      const matchedCountry = findCountryByAlpha2(input.countryAlpha2);
      const decimals =
        matchedCountry?.currencyCode === requestedUpper
          ? matchedCountry.currencyDecimals
          : 2;
      transactionCurrency = requestedUpper;
      exchangeRate = liveRate;
      transactionAmount = roundCurrencyAmount(baseAmountInr * liveRate, decimals);
    }
  }

  const orderId = `ord_${Date.now()}_${crypto.randomBytes(4).toString("hex")}`;
  const orderCode = `VA-ORD-${new Date().getUTCFullYear()}-${crypto.randomInt(
    1000,
    9999
  )}`;
  const now = new Date().toISOString();

  // Strictly enforce sandbox unless explicit live approval exists
  const liveApproved = isLivePaymentsEnabled();
  const rzpKeyId = process.env.RAZORPAY_KEY_ID?.trim() || "";
  const rzpSecret = process.env.RAZORPAY_KEY_SECRET?.trim() || "";
  const stripeSecret = process.env.STRIPE_SECRET_KEY?.trim() || "";

  let gatewayMode = "sandbox_simulation";
  let gatewayOrderId = `sbx_${input.gateway}_${crypto.randomBytes(6).toString("hex")}`;
  let checkoutUrl: string | null = null;

  if (
    input.gateway === "razorpay" &&
    rzpKeyId &&
    rzpSecret &&
    (liveApproved || rzpKeyId.startsWith("rzp_test_"))
  ) {
    const minorUnitFactor = ["JPY", "KRW", "VND"].includes(transactionCurrency) ? 1 : 100;
    const auth = Buffer.from(`${rzpKeyId}:${rzpSecret}`).toString("base64");
    const rzpRes = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: Math.round(transactionAmount * minorUnitFactor),
        currency: transactionCurrency,
        receipt: orderCode,
        notes: {
          package_id: pkg.id,
          base_amount_inr: String(baseAmountInr),
          customer_email: input.customerEmail,
        },
      }),
    });
    if (rzpRes.ok) {
      const rzpData = (await rzpRes.json()) as { id: string };
      gatewayOrderId = rzpData.id;
      gatewayMode = liveApproved ? "live" : "sandbox_gateway";
    }
  } else if (
    input.gateway === "stripe" &&
    stripeSecret &&
    (liveApproved || stripeSecret.startsWith("sk_test_"))
  ) {
    const minorUnitFactor = ["JPY", "KRW", "VND"].includes(transactionCurrency) ? 1 : 100;
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
    const params = new URLSearchParams();
    params.set("mode", "payment");
    params.set("success_url", `${siteUrl}/checkout?order=${orderCode}&status=success`);
    params.set("cancel_url", `${siteUrl}/checkout?order=${orderCode}&status=cancelled`);
    params.set("customer_email", input.customerEmail);
    params.set("line_items[0][price_data][currency]", transactionCurrency.toLowerCase());
    params.set("line_items[0][price_data][product_data][name]", pkg.name);
    params.set(
      "line_items[0][price_data][unit_amount]",
      String(Math.round(transactionAmount * minorUnitFactor))
    );
    params.set("line_items[0][quantity]", "1");

    const stripeRes = await fetch("https://api.stripe.com/v1/checkout/sessions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${stripeSecret}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: params.toString(),
    });
    if (stripeRes.ok) {
      const sessionData = (await stripeRes.json()) as { id: string; url?: string };
      gatewayOrderId = sessionData.id;
      checkoutUrl = sessionData.url || null;
      gatewayMode = liveApproved ? "live" : "sandbox_gateway";
    }
  }

  await db.execute(
    `INSERT INTO payment_orders (
      id, order_code, idempotency_key, package_id, package_name,
      customer_name, customer_email, customer_phone, country_alpha2,
      base_currency, base_amount_inr, transaction_currency, transaction_amount,
      exchange_rate, gateway, gateway_mode, gateway_order_id, status, metadata_json,
      created_at, updated_at
    ) VALUES (
      $1, $2, $3, $4, $5,
      $6, $7, $8, $9,
      $10, $11, $12, $13,
      $14, $15, $16, $17, $18, $19,
      $20, $21
    )`,
    [
      orderId,
      orderCode,
      input.idempotencyKey,
      pkg.id,
      pkg.name,
      input.customerName,
      input.customerEmail.toLowerCase(),
      input.customerPhone,
      input.countryAlpha2.toUpperCase(),
      DEFAULT_CURRENCY,
      baseAmountInr,
      transactionCurrency,
      transactionAmount,
      exchangeRate,
      input.gateway,
      gatewayMode,
      gatewayOrderId,
      "created",
      JSON.stringify({ rateDate: fx.rateDate, currencyFallbackReason }),
      now,
      now,
    ]
  );

  const signingSecret =
    input.gateway === "razorpay" && rzpSecret
      ? rzpSecret
      : getSandboxSigningSecret();

  return {
    orderId,
    orderCode,
    packageName: pkg.name,
    baseAmountInr,
    transactionCurrency,
    transactionAmount,
    exchangeRate,
    rateDate: fx.rateDate,
    currencyFallbackReason,
    gateway: input.gateway,
    gatewayMode,
    gatewayOrderId,
    checkoutUrl,
    razorpayKeyId: input.gateway === "razorpay" && rzpKeyId ? rzpKeyId : undefined,
    status: "created",
    reusedExisting: false,
    sandboxTestToken:
      gatewayMode === "sandbox_simulation"
        ? computeHmacSignature(
            `${gatewayOrderId}|sim_pay_${orderCode}`,
            signingSecret
          )
        : undefined,
  };
}

export async function verifyAndRecordPayment(
  db: DbClient,
  input: {
    orderId: string;
    outcome: "authorize" | "fail" | "cancel";
    gatewayPaymentId?: string;
    signature?: string;
    failureReason?: string;
  }
) {
  const order = await db.queryOne<{
    id: string;
    order_code: string;
    package_name: string;
    customer_name: string;
    customer_email: string;
    base_amount_inr: number;
    transaction_currency: string;
    transaction_amount: number;
    gateway: string;
    gateway_mode: string;
    gateway_order_id: string;
    status: string;
  }>("SELECT * FROM payment_orders WHERE id = $1 LIMIT 1", [input.orderId]);

  if (!order) {
    return { ok: false, statusCode: 404, error: "Payment order not found." };
  }

  const now = new Date().toISOString();

  // Duplicate transaction guard: never double-record an already paid order
  if (order.status === "paid") {
    const existingTx = await db.queryOne<{ receipt_code: string; gateway_payment_id: string }>(
      "SELECT receipt_code, gateway_payment_id FROM payment_transactions WHERE order_id = $1 AND status = 'paid' LIMIT 1",
      [order.id]
    );
    return {
      ok: true,
      duplicatePrevented: true,
      status: "paid",
      orderCode: order.order_code,
      receiptCode: existingTx?.receipt_code || `VA-REC-${order.order_code}`,
      baseAmountInr: order.base_amount_inr,
      transactionCurrency: order.transaction_currency,
      transactionAmount: order.transaction_amount,
      gatewayMode: order.gateway_mode,
    };
  }

  if (input.outcome === "cancel" || input.outcome === "fail") {
    const nextStatus = input.outcome === "cancel" ? "cancelled" : "failed";
    const receiptCode = `VA-TX-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
    await db.execute(
      "UPDATE payment_orders SET status = $1, updated_at = $2 WHERE id = $3",
      [nextStatus, now, order.id]
    );
    await db.execute(
      `INSERT INTO payment_transactions (
        id, order_id, receipt_code, gateway, gateway_payment_id, signature_verified,
        amount_inr, transaction_currency, transaction_amount, status, failure_reason,
        raw_payload_json, created_at
      ) VALUES ($1, $2, $3, $4, $5, 0, $6, $7, $8, $9, $10, $11, $12)`,
      [
        `tx_${Date.now()}_${crypto.randomBytes(3).toString("hex")}`,
        order.id,
        receiptCode,
        order.gateway,
        input.gatewayPaymentId || "",
        order.base_amount_inr,
        order.transaction_currency,
        order.transaction_amount,
        nextStatus,
        input.failureReason ||
          (nextStatus === "cancelled"
            ? "Customer cancelled sandbox checkout."
            : "Payment declined by sandbox test card."),
        JSON.stringify({ outcome: input.outcome }),
        now,
      ]
    );
    return {
      ok: true,
      duplicatePrevented: false,
      status: nextStatus,
      orderCode: order.order_code,
      receiptCode,
      baseAmountInr: order.base_amount_inr,
      transactionCurrency: order.transaction_currency,
      transactionAmount: order.transaction_amount,
      gatewayMode: order.gateway_mode,
    };
  }

  // outcome === "authorize": MUST verify HMAC signature strictly!
  const paymentId = input.gatewayPaymentId?.trim() || "";
  const providedSig = input.signature?.trim() || "";

  const rzpSecret = process.env.RAZORPAY_KEY_SECRET?.trim();
  const verificationSecret =
    order.gateway === "razorpay" && rzpSecret
      ? rzpSecret
      : getSandboxSigningSecret();

  const signaturePayload = `${order.gateway_order_id}|${paymentId}`;
  const verified = safeVerifySignature(signaturePayload, providedSig, verificationSecret);

  if (!verified) {
    return {
      ok: false,
      statusCode: 403,
      error: "Payment signature verification failed. Order remains unpaid.",
    };
  }

  const receiptCode = `VA-REC-${new Date().getUTCFullYear()}-${crypto.randomInt(
    1000,
    9999
  )}`;
  await db.execute(
    "UPDATE payment_orders SET status = 'paid', updated_at = $1 WHERE id = $2",
    [now, order.id]
  );
  await db.execute(
    `INSERT INTO payment_transactions (
      id, order_id, receipt_code, gateway, gateway_payment_id, signature_verified,
      amount_inr, transaction_currency, transaction_amount, status, failure_reason,
      raw_payload_json, created_at
    ) VALUES ($1, $2, $3, $4, $5, 1, $6, $7, $8, 'paid', '', $9, $10)`,
    [
      `tx_${Date.now()}_${crypto.randomBytes(3).toString("hex")}`,
      order.id,
      receiptCode,
      order.gateway,
      paymentId,
      order.base_amount_inr,
      order.transaction_currency,
      order.transaction_amount,
      JSON.stringify({ mode: order.gateway_mode, verified: true }),
      now,
    ]
  );

  await db.execute(
    `INSERT INTO admin_notifications (id, type, title, message, link, is_read, created_at)
     VALUES ($1, $2, $3, $4, $5, 0, $6)`,
    [
      `notif_${Date.now()}_${crypto.randomBytes(2).toString("hex")}`,
      "payment_sandbox",
      `Payment Verified (${order.gateway_mode}) · ${receiptCode}`,
      `${order.customer_name} authorized ${order.package_name} (Base ₹${order.base_amount_inr.toLocaleString("en-IN")} / ${order.transaction_currency} ${order.transaction_amount})`,
      "/admin/settings",
      now,
    ]
  );

  return {
    ok: true,
    duplicatePrevented: false,
    status: "paid",
    orderCode: order.order_code,
    receiptCode,
    packageName: order.package_name,
    customerName: order.customer_name,
    customerEmail: order.customer_email,
    baseAmountInr: order.base_amount_inr,
    transactionCurrency: order.transaction_currency,
    transactionAmount: order.transaction_amount,
    gatewayMode: order.gateway_mode,
    paidAt: now,
  };
}

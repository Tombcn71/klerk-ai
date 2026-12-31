import { NextResponse } from "next/server";
import { viewer } from "@/lib/auth/session";
import { getAccount, hasAccess, saveCustomer } from "@/lib/billing/accounts";
import { isInterval, isPlan, lookupKey, siteUrl, stripe } from "@/lib/billing/stripe";
import { trialDays } from "@/lib/pricing";

/** Starts the Stripe Checkout (14 days free) for the office and returns its address. */
export async function POST(request: Request) {
  const who = await viewer();
  const officeId = who?.officeId;
  if (!officeId) return NextResponse.json({ error: "auth" }, { status: 401 });
  if (who.role !== "owner") return NextResponse.json({ error: "owner" }, { status: 403 });
  const s = stripe();
  if (!s) return NextResponse.json({ error: "not-configured" }, { status: 503 });

  const body = (await request.json().catch(() => null)) as { plan?: unknown; interval?: unknown; lang?: unknown } | null;
  if (!isPlan(body?.plan) || !isInterval(body?.interval)) return NextResponse.json({ error: "invalid" }, { status: 400 });
  const lang = body?.lang === "en" ? "en" : "nl";
  const prefix = lang === "en" ? "/en" : "";

  const account = await getAccount(officeId);
  // Someone with a running subscription changes plan in the Stripe portal, not through a second checkout.
  if (hasAccess(account)) return NextResponse.json({ error: "has-subscription" }, { status: 409 });

  const prices = await s.prices.list({ lookup_keys: [lookupKey(body.plan, body.interval)], active: true });
  const price = prices.data[0];
  if (!price) return NextResponse.json({ error: "no-price" }, { status: 500 });

  let customerId = account?.customerId ?? null;
  if (!customerId) {
    const customer = await s.customers.create({
      email: who.email,
      name: who.name || undefined,
      metadata: { office_id: officeId },
    });
    customerId = customer.id;
    await saveCustomer(officeId, customerId);
  }

  const base = siteUrl(request);
  const session = await s.checkout.sessions.create({
    mode: "subscription",
    customer: customerId,
    line_items: [{ price: price.id, quantity: 1 }],
    subscription_data: { trial_period_days: trialDays, metadata: { office_id: officeId } },
    client_reference_id: officeId,
    locale: lang,
    allow_promotion_codes: true,
    billing_address_collection: "required",
    // Stripe Tax works out the VAT: reverse charge (0%) for a business with a valid VAT number, the set rate otherwise.
    automatic_tax: { enabled: true },
    tax_id_collection: { enabled: true },
    customer_update: { name: "auto", address: "auto" },
    success_url: `${base}${prefix}/dashboard/abonnement?status=success`,
    cancel_url: `${base}${prefix}/dashboard/abonnement?status=cancelled`,
  });
  return NextResponse.json({ url: session.url });
}

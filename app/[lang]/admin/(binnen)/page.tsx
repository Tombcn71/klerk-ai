import type { Metadata } from "next";
import { Suspense } from "react";
import { Eye } from "lucide-react";
import { DashboardLoading } from "@/components/design/dashboard-loading";
import { listCustomers, requireAdmin, type Customer } from "@/lib/admin";
import { paidSubscriptions } from "@/lib/billing/revenue";
import { stripe } from "@/lib/billing/stripe";
import { planLimit } from "@/lib/billing/usage";
import { watchAction } from "../actions";

export const metadata: Metadata = { title: "Klanten — Klerk AI", robots: { index: false, follow: false } };

const day = (d: Date) => new Intl.DateTimeFormat("nl-NL", { timeZone: "Europe/Amsterdam", day: "numeric", month: "long" }).format(d);

/** Whole euros without decimals, otherwise with cents. */
const money = (cents: number) =>
  new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR", minimumFractionDigits: cents % 100 ? 2 : 0, maximumFractionDigits: 2 }).format(cents / 100);

function subscription(c: Customer, paid: Map<string, number> | null): string {
  if (!c.status) return "Geen abonnement";
  const plan = c.plan ? c.plan.charAt(0).toUpperCase() + c.plan.slice(1) : "Abonnement";
  const end = c.cancels ? ", stopt daarna" : "";
  if (c.status === "trialing") return `${plan}, proef tot ${c.trialEnd ? day(c.trialEnd) : "onbekend"}${end}`;
  if (c.status === "active") return `${plan}, ${paid && !paid.has(c.subscriptionId ?? "") ? "gratis" : "betaalt"}${end}`;
  if (c.status === "past_due") return `${plan}, betaling mislukt`;
  return `${plan}, gestopt`;
}

async function Customers() {
  await requireAdmin();
  const [list, paid] = await Promise.all([listCustomers(), paidSubscriptions(stripe())]);
  const total = paid ? [...paid.values()].reduce((a, b) => a + b, 0) : 0;
  return (
    <div className="dash">
      <header className="dash-head">
        <h1>Welkom terug, Tom.</h1>
      </header>
      <section className="dash-stats" aria-label="Inkomsten">
        <div className="dash-stat">
          <span>Maandelijkse inkomsten</span>
          <strong>{paid ? money(total) : "–"}</strong>
          <small>{paid ? `van ${paid.size} betalende ${paid.size === 1 ? "klant" : "klanten"}, exclusief btw` : "Stripe is nu niet bereikbaar"}</small>
        </div>
      </section>
      <h2>Klanten ({list.length})</h2>
      {list.length === 0 && <p className="dash-empty">Nog geen klanten.</p>}
      <div className="dash-list">
        {list.map((c) => {
          const limit = planLimit(c.plan);
          return (
            <article key={c.officeId} className="dash-request">
              <header>
                <div>
                  <strong>{c.name}</strong>
                  <span className={`dash-badge ${c.status === "active" || c.status === "trialing" ? "appointment" : ""}`}>{subscription(c, paid)}</span>
                </div>
                <small>sinds {day(c.since)}</small>
              </header>
              <p className="dash-contact">
                <a href={`mailto:${c.email}`}>{c.email}</a>
                {c.site && (
                  <a href={c.site} target="_blank" rel="noopener noreferrer">
                    {new URL(c.site).hostname.replace(/^www\./, "")}
                  </a>
                )}
              </p>
              <p className="dash-empty">
                Deze maand: {c.conversations}
                {limit ? ` van ${limit}` : ""} gesprekken, {c.requests} {c.requests === 1 ? "aanvraag" : "aanvragen"}.
                <br />
                {c.missing.length === 0 ? "Alles is ingesteld." : `Ontbreekt nog: ${c.missing.join(", ")}.`}
              </p>
              <form action={watchAction}>
                <input type="hidden" name="office" value={c.officeId} />
                <button type="submit" className="button button-outline">
                  <Eye size={15} /> Meekijken
                </button>
              </form>
            </article>
          );
        })}
      </div>
    </div>
  );
}

export default function AdminCustomersPage() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <Customers />
    </Suspense>
  );
}

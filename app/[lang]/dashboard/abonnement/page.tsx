import type { Metadata } from "next";
import { Suspense } from "react";
import { requireOffice } from "@/lib/auth/session";
import { Page } from "@/components/design/pages/dashboard-abonnement";
import { getAccount } from "@/lib/billing/accounts";
import { isInterval, isPlan } from "@/lib/billing/stripe";

export const metadata: Metadata = {
  title: "Abonnement — Klerk AI",
  description: "De Klerk AI werkruimte: abonnement.",
  robots: { index: false, follow: false },
};

async function Billing({ searchParams }: { searchParams: PageProps<"/[lang]/dashboard/abonnement">["searchParams"] }) {
  const { officeId, role } = await requireOffice();
  if (role !== "owner") {
    return (
      <div className="dash">
        <header className="dash-head">
          <h1>Abonnement</h1>
          <p>De eigenaar van het kantoor regelt het abonnement.</p>
        </header>
      </div>
    );
  }
  const account = await getAccount(officeId);
  const q = await searchParams;
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
  const plan = one(q.plan);
  const interval = one(q.interval);
  const status = one(q.status);
  return (
    <Page
      account={
        account && {
          plan: account.plan,
          interval: account.interval,
          status: account.status,
          trialEnd: account.trialEnd?.toISOString() ?? null,
          periodEnd: account.periodEnd?.toISOString() ?? null,
          cancelAtPeriodEnd: account.cancelAtPeriodEnd,
        }
      }
      preselect={isPlan(plan) && isInterval(interval) ? { plan, interval } : undefined}
      notice={status === "success" || status === "cancelled" ? status : null}
    />
  );
}

export default function DashboardAbonnementPage(props: PageProps<"/[lang]/dashboard/abonnement">) {
  return (
    <Suspense>
      <Billing searchParams={props.searchParams} />
    </Suspense>
  );
}

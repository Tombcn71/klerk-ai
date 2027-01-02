import type { Metadata } from "next";
import { Suspense } from "react";
import { DashboardLoading } from "@/components/design/dashboard-loading";
import { requireAccess } from "@/lib/billing/access";
import { ArrowRight } from "lucide-react";
import { Link } from "@/components/design/link";
import { RequestCard, Stat, Status, type Step } from "@/components/design/dashboard-views";
import { getAssistantForOffice } from "@/lib/assistants";
import { getAccount } from "@/lib/billing/accounts";
import { monthConversations, planLimit } from "@/lib/billing/usage";
import { getConnections } from "@/lib/calendar/store";
import { monthCounts, requestsFor } from "@/lib/requests";

export const metadata: Metadata = {
  title: "Overzicht — Klerk AI",
  description: "Wat Klerk voor je heeft gedaan.",
  robots: { index: false, follow: false },
};

const daysLeft = (d: Date | null) => (d ? Math.max(0, Math.ceil((d.getTime() - Date.now()) / 86400000)) : 0);

async function Overview() {
  const { officeId, name: fullName } = await requireAccess();
  const [account, assistant, calendars, counts, conversations, latest] = await Promise.all([
    getAccount(officeId),
    getAssistantForOffice(officeId),
    getConnections(officeId),
    monthCounts(officeId),
    monthConversations(officeId),
    requestsFor(officeId, 5),
  ]);
  const steps: Step[] = [
    { label: "Klerk kent je website nog niet", hint: "Vul je website in, dan leest Klerk hem.", done: Boolean(assistant), to: "/dashboard/train" },
    { label: "Je prijzen ontbreken nog", hint: "Zodat Klerk een prijs kan noemen.", done: Boolean(assistant?.prices.trim()), to: "/dashboard/train" },
    { label: "Je e-mailadres voor aanvragen ontbreekt", hint: "Zonder dit weet je niet wanneer er iets binnenkomt.", done: Boolean(assistant?.notifyEmail), to: "/dashboard/assistent" },
    { label: "Je agenda is niet gekoppeld", hint: "Dan komen afspraken vanzelf in je agenda.", done: calendars.length > 0, to: "/dashboard/assistent", hash: "agenda" },
    { label: "Klerk staat nog niet op je website", hint: "Plak één regel code in je website. Dit verdwijnt vanzelf zodra Klerk daar voor het eerst geladen is.", done: Boolean(assistant?.installedAt), to: "/dashboard/assistent", hash: "website" },
  ];
  const limit = planLimit(account?.plan);
  const ready = steps.every((s) => s.done);
  const name = fullName.trim().split(/\s+/)[0];
  return (
    <div className="dash">
      <header className="dash-head">
        <h1>{name ? `Welkom terug, ${name}.` : "Welkom terug."}</h1>
        <p>{ready ? "Dit is wat Klerk voor je heeft gedaan." : "Nog een paar stappen en Klerk is klaar."}</p>
      </header>

      {account?.status === "trialing" && (
        <p className="dash-trial">Proefperiode: nog {daysLeft(account.trialEnd)} dagen.</p>
      )}

      <Status steps={steps} />

      <section className="dash-stats">
        <Stat label="Gesprekken" value={conversations} note={limit ? `van ${limit} deze maand` : "deze maand"} />
        <Stat label="Aanvragen" value={counts.requests} note="deze maand" />
        <Stat label="Afspraken" value={counts.appointments} note="deze maand" />
      </section>

      <section className="dash-card">
        <div className="dash-card-head">
          <h2>Laatste aanvragen</h2>
          {latest.length > 0 && (
            <Link className="dash-link" to="/dashboard/aanvragen">
              Alles bekijken <ArrowRight size={14} />
            </Link>
          )}
        </div>
        {latest.length === 0 ? (
          <p className="dash-empty">
            Nog geen aanvragen. Zodra een bezoeker een afspraak of offerte vraagt, staat die hier.
          </p>
        ) : (
          <div className="dash-list">
            {latest.map((r) => (
              <RequestCard key={r.id} r={r} />
            ))}
          </div>
        )}
      </section>

    </div>
  );
}

export default function DashboardIndexPage() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <Overview />
    </Suspense>
  );
}

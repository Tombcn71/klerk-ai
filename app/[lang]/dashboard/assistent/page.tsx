import type { Metadata } from "next";
import { Suspense } from "react";
import { requireAccess } from "@/lib/billing/access";
import { Page } from "@/components/design/pages/dashboard-assistent";
import { assistantView, getAssistantForOffice } from "@/lib/assistants";

export const metadata: Metadata = {
  title: "Koppelingen — Klerk AI",
  description: "Koppel je agenda en zet Klerk op je website.",
  robots: { index: false, follow: false },
};

async function Setup() {
  const { officeId } = await requireAccess();
  const a = await getAssistantForOffice(officeId);
  return <Page assistant={a && assistantView(a)} />;
}

export default function DashboardAssistentPage() {
  return (
    <Suspense>
      <Setup />
    </Suspense>
  );
}

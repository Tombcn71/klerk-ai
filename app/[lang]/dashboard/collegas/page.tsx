import type { Metadata } from "next";
import { Suspense } from "react";
import { DashboardLoading } from "@/components/design/dashboard-loading";
import { Colleagues } from "@/components/design/colleagues";
import { requireAccess } from "@/lib/billing/access";
import { officeInvitations, officeMembers } from "@/lib/auth/office";

export const metadata: Metadata = {
  title: "Collega's — Klerk AI",
  description: "Werk samen met je collega's in Klerk.",
  robots: { index: false, follow: false },
};

async function Content() {
  const { officeId, role, userId } = await requireAccess();
  const owner = role === "owner";
  const [members, invitations] = await Promise.all([officeMembers(officeId), owner ? officeInvitations(officeId) : []]);
  return <Colleagues officeId={officeId} me={userId} owner={owner} members={members} invitations={invitations} />;
}

export default function DashboardCollegasPage() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <Content />
    </Suspense>
  );
}

import type { Metadata } from "next";
import { Suspense } from "react";
import { Colleagues } from "@/components/design/colleagues";
import { requireOffice } from "@/lib/auth/session";
import { officeInvitations, officeMembers } from "@/lib/auth/office";

export const metadata: Metadata = {
  title: "Collega's — Klerk AI",
  description: "Werk samen met je collega's in Klerk.",
  robots: { index: false, follow: false },
};

async function Content() {
  const { officeId, role, userId } = await requireOffice();
  const owner = role === "owner";
  const [members, invitations] = await Promise.all([officeMembers(officeId), owner ? officeInvitations(officeId) : []]);
  return <Colleagues officeId={officeId} me={userId} owner={owner} members={members} invitations={invitations} />;
}

export default function DashboardCollegasPage() {
  return (
    <Suspense>
      <Content />
    </Suspense>
  );
}

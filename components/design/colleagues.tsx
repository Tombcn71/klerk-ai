"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { authClient } from "@/lib/auth/client";
import type { OfficeInvitation, OfficeMember } from "@/lib/auth/office";
import { toast } from "./toast";

const ERRORS: Record<string, string> = {
  USER_IS_ALREADY_A_MEMBER_OF_THIS_ORGANIZATION: "Deze collega doet al mee.",
  USER_IS_ALREADY_INVITED_TO_THIS_ORGANIZATION: "Deze collega is al uitgenodigd.",
  INVITATION_LIMIT_REACHED: "Er staan te veel uitnodigingen open.",
  INVALID_EMAIL: "Dit e-mailadres klopt niet.",
};

export function Colleagues({ officeId, me, owner, members, invitations }: { officeId: string; me: string; owner: boolean; members: OfficeMember[]; invitations: OfficeInvitation[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function run(call: Promise<{ error: { code?: string } | null }>, done: string): Promise<boolean> {
    setBusy(true);
    const { error } = await call;
    setBusy(false);
    if (error) toast(ERRORS[error.code ?? ""] ?? "Dat lukte niet. Probeer het opnieuw.", "error");
    else toast(done);
    router.refresh();
    return !error;
  }

  async function invite(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const email = String(new FormData(form).get("email")).trim();
    if (await run(authClient.organization.inviteMember({ email, role: "member", organizationId: officeId }), "Uitnodiging verstuurd.")) form.reset();
  }

  return (
    <div className="dash">
      <header className="dash-head">
        <h1>Collega&apos;s</h1>
        <p>Iedereen heeft een eigen account en ziet dezelfde aanvragen en instellingen.</p>
      </header>

      {owner && (
        <section className="dash-card">
          <h2>Collega uitnodigen</h2>
          <form className="setup-form colleague-form" onSubmit={invite}>
            <input name="email" type="email" required maxLength={200} placeholder="E-mailadres" aria-label="E-mailadres van je collega" />
            <button type="submit" className="button button-dark" disabled={busy}>
              Uitnodigen
            </button>
          </form>
        </section>
      )}

      <section className="dash-card">
        <ul className="doc-list">
          {members.map((m) => (
            <li key={m.id}>
              <span>
                <strong>{m.name}</strong> {m.email}
              </span>
              {m.owner ? (
                <small>Eigenaar</small>
              ) : (
                owner &&
                m.userId !== me && (
                  <button
                    type="button"
                    disabled={busy}
                    aria-label={`${m.name} verwijderen`}
                    onClick={() => {
                      if (window.confirm(`${m.name} verwijderen? Deze collega ziet jullie aanvragen dan niet meer.`))
                        void run(authClient.organization.removeMember({ memberIdOrEmail: m.id, organizationId: officeId }), "Collega verwijderd.");
                    }}
                  >
                    <X size={16} />
                  </button>
                )
              )}
            </li>
          ))}
          {invitations.map((i) => (
            <li key={i.id}>
              <span>{i.email}</span>
              <small>Uitgenodigd</small>
              <button type="button" disabled={busy} aria-label={`Uitnodiging voor ${i.email} intrekken`} onClick={() => run(authClient.organization.cancelInvitation({ invitationId: i.id }), "Uitnodiging ingetrokken.")}>
                <X size={16} />
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

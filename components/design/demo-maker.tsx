"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, Eye, Loader2, Mail } from "lucide-react";
import { eventAction } from "@/app/[lang]/admin/actions";
import { hostOf, type MadeDemo } from "@/lib/crm";
import { CopyLink } from "./copy-link";
import { toast } from "./toast";

type Demo = MadeDemo & { prospectId: string | null; sent: boolean };

const problems: Record<string, string> = {
  invalid: "Dit is geen goed website-adres.",
  fetch: "Deze website kan Klerk niet lezen.",
  auth: "Je bent uitgelogd. Log opnieuw in.",
};
const moment = (at: string) => new Intl.DateTimeFormat("nl-NL", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Amsterdam" }).format(new Date(at));
const mail = (d: Demo) =>
  `mailto:?subject=${encodeURIComponent(`Klerk op de website van ${d.name}`)}&body=${encodeURIComponent(
    `Hallo,\n\nHier is de demo van Klerk op jullie website:\n${d.link}\n\nStel Klerk gerust een vraag, net zoals een bezoeker dat zou doen.\n\nGroet,\nTom\nKlerk AI`,
  )}`;

export function DemoMaker({ demos, site }: { demos: Demo[]; site: string }) {
  const router = useRouter();
  const [text, setText] = useState(site);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const [shown, setShown] = useState<string | null>(null);
  const [saving, start] = useTransition();

  async function make() {
    setBusy(true);
    setProblem("");
    const res = await fetch("/api/demo/admin", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ url: text }) }).catch(() => null);
    if (res?.ok) {
      setText("");
      toast("Je demo is klaar.");
      router.refresh();
    } else {
      const error = ((await res?.json().catch(() => null)) as { error?: string } | null)?.error ?? "";
      setProblem(problems[error] ?? "Dit is niet gelukt. Probeer het nog eens.");
    }
    setBusy(false);
  }

  const sent = (d: Demo) =>
    start(async () => {
      try {
        await eventAction(d.prospectId!, "demo");
        toast(`${d.name}: demo gestuurd.`);
      } catch {
        toast("Dat is niet gelukt. Probeer het nog eens.", "error");
      }
    });

  return (
    <div className="dash">
      <header className="dash-head">
        <h1>Demo</h1>
        <p>Vul een website in. Je krijgt een link met Klerk op die website. Het bedrijf komt ook in je bellijst.</p>
      </header>

      <section className="dash-card">
        <form
          className="crm-filter demo-form"
          onSubmit={(e) => {
            e.preventDefault();
            void make();
          }}
        >
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Website, bijv. kantoorjansen.nl"
            aria-label="Website"
            inputMode="url"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            required
            maxLength={300}
            disabled={busy}
          />
          <button type="submit" className="button button-dark" disabled={busy}>
            {busy && <Loader2 size={15} className="spin" />} {busy ? "Bezig…" : "Demo maken"}
          </button>
        </form>
        {(busy || problem) && (
          <p className="dash-empty demo-note" role="status">
            {busy ? "Klerk leest de website. Dit kan even duren." : problem}
          </p>
        )}
      </section>

      <section className="dash-card crm-list">
        <h2>Gemaakte demo&apos;s ({demos.length})</h2>
        {demos.length === 0 && <p className="dash-empty">Nog geen demo&apos;s.</p>}
        {demos.map((d) => (
          <article key={d.id} className="crm-row">
            <header>
              <strong>{d.name}</strong>
              {d.sent && <span className="dash-badge stage-demo">Gestuurd</span>}
            </header>
            <p className="dash-empty">
              {hostOf(d.site)}, {moment(d.at)}
              <br />
              <span className="demo-link">{d.link}</span>
            </p>
            <div className="crm-steps">
              <CopyLink link={d.link} />
              <a className="button button-outline" href={mail(d)}>
                <Mail size={15} /> Mailen
              </a>
              <button type="button" className="button button-outline" aria-expanded={shown === d.id} onClick={() => setShown(shown === d.id ? null : d.id)}>
                <Eye size={15} /> {shown === d.id ? "Sluiten" : "Bekijken"}
              </button>
              {d.prospectId && !d.sent && (
                <button type="button" className="button button-dark" disabled={saving} onClick={() => sent(d)}>
                  <Check size={15} /> Gestuurd
                </button>
              )}
            </div>
            {shown === d.id && <iframe className="demo-frame" src={d.link} title={`Demo van ${d.name}`} allow="microphone" />}
          </article>
        ))}
      </section>
    </div>
  );
}

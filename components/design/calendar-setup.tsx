"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Check, Loader2 } from "lucide-react";
import { toast } from "./toast";

type Kind = "phone" | "office" | "video" | "onsite";
type Settings = { days: number[]; startHour: number; endHour: number; minutes: number; mode: "direct" | "ask"; kinds: Kind[]; address: string; videoLink: string };
const KINDS: [Kind, string][] = [
  ["phone", "Telefonisch"],
  ["office", "Op kantoor"],
  ["video", "Videogesprek"],
  ["onsite", "Bij de klant"],
];
type View = {
  connection: { provider: "google" | "microsoft"; account: string; settings: Settings } | null;
  available: { google: boolean; microsoft: boolean };
};

const DAYS = ["Ma", "Di", "Wo", "Do", "Vr", "Za", "Zo"];
const MINUTES = [15, 30, 45, 60, 90, 120];
const NAME = { google: "Google Agenda", microsoft: "Outlook" } as const;

const outcome = () => new URLSearchParams(window.location.search).get("agenda");

/** Connect the agenda and choose three things: which days and hours, how long, and whether Klerk books straight away. */
function GoogleLogo() {
  return (
    <svg className="link-logo" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.5z" />
      <path fill="#FBBC05" d="M10.5 28.7c-.5-1.5-.8-3.1-.8-4.7s.3-3.200.8-4.700l-7.900-6.100C.9 16.500 0 20.100 0 24s.9 7.500 2.600 10.800l7.900-6.100z" />
      <path fill="#34A853" d="M24 48c6.500 0 11.900-2.100 15.900-5.800l-7.500-5.800c-2.100 1.400-4.800 2.300-8.400 2.300-6.300 0-11.600-4.100-13.500-9.800l-7.900 6.100C6.500 42.600 14.600 48 24 48z" />
    </svg>
  );
}

function MicrosoftLogo() {
  return (
    <svg className="link-logo" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#F25022" d="M3 3h20.500v20.500H3z" />
      <path fill="#7FBA00" d="M24.500 3H45v20.500H24.500z" />
      <path fill="#00A4EF" d="M3 24.500h20.500V45H3z" />
      <path fill="#FFB900" d="M24.500 24.500H45V45H24.500z" />
    </svg>
  );
}

const LOGO = { google: <GoogleLogo />, microsoft: <MicrosoftLogo /> };

export function CalendarSetup() {
  const [view, setView] = useState<View | null>(null);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [busy, setBusy] = useState(false);
  const flag = useSyncExternalStore(() => () => {}, outcome, () => null);

  useEffect(() => {
    let alive = true;
    fetch("/api/calendar")
      .then((r) => (r.ok ? (r.json() as Promise<View>) : null))
      .then((v) => {
        if (!alive || !v) return;
        setView(v);
        setSettings(v.connection?.settings ?? null);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  async function save() {
    if (!settings) return;
    if (settings.kinds.includes("office") && !settings.address.trim()) return toast("Vul het adres van je kantoor in.", "error");
    if (settings.kinds.includes("video") && !/^https:\/\/\S+$/.test(settings.videoLink.trim())) return toast("Plak de volledige link van je videogesprek (begint met https://).", "error");
    setBusy(true);
    const res = await fetch("/api/calendar", { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify(settings) });
    setBusy(false);
    toast(res.ok ? "Je agenda-instellingen zijn opgeslagen." : "Opslaan is niet gelukt. Probeer het nog eens.", res.ok ? "ok" : "error");
  }

  async function disconnect() {
    setBusy(true);
    const res = await fetch("/api/calendar", { method: "DELETE" });
    setBusy(false);
    if (res.ok) {
      setView((await res.json()) as View);
      setSettings(null);
      toast("Je agenda is ontkoppeld.");
    }
  }

  const change = (patch: Partial<Settings>) => setSettings((s) => (s ? { ...s, ...patch } : s));

  return (
    <article className="saas-card setup-card">
      <div className="card-heading">
        <div>
          <h2>2. Koppel je agenda</h2>
          <p>Klerk ziet wanneer je vrij bent en zet afspraken direct in je agenda. Alleen je vrije tijden gaan naar onze AI-leverancier, nooit wat er in je agenda staat.</p>
        </div>
      </div>

      {flag === "gekoppeld" && view?.connection && (
        <p className="setup-note">
          <Check size={14} /> Je agenda is gekoppeld.
        </p>
      )}
      {flag === "mislukt" && (
        <p className="setup-note" role="alert">
          Het koppelen is niet gelukt. Probeer het nog eens.
        </p>
      )}

      {flag === "rechten" && (
        <p className="setup-note" role="alert">
          Klerk heeft alle vinkjes op het Google-scherm nodig. Klik nog eens op Koppel en zet ze allemaal aan.
        </p>
      )}

      {!view && <p className="setup-note">Even laden…</p>}

      {view && (
        <ul className="link-list">
          {(["google", "microsoft"] as const).map((p) => {
            const on = view.connection?.provider === p;
            return (
              <li key={p} className="link-row">
                {LOGO[p]}
                <div className="link-text">
                  <strong>{NAME[p]}</strong>
                  <span className={on ? "link-state on" : "link-state"}>
                    {on ? (
                      <>
                        <Check size={14} /> Gekoppeld{view.connection?.account ? ` (${view.connection.account})` : ""}
                      </>
                    ) : (
                      "Niet gekoppeld"
                    )}
                  </span>
                </div>
                {!on && !view.connection && (view.available[p] ? (
                  <a className="button button-dark" href={`/api/calendar/connect/${p}`}>
                    Koppel
                  </a>
                ) : (
                  <button className="button button-outline" disabled>
                    Volgt binnenkort
                  </button>
                ))}
              </li>
            );
          })}
        </ul>
      )}

      {view?.connection && settings && (
        <div className="setup-options">
          <div>
            <strong>Op welke dagen mag Klerk afspraken maken?</strong>
            <div className="segmented" role="group" aria-label="Werkdagen">
              {DAYS.map((label, i) => (
                <button
                  key={label}
                  className={settings.days.includes(i + 1) ? "active" : ""}
                  aria-pressed={settings.days.includes(i + 1)}
                  onClick={() => {
                    const day = i + 1;
                    const days = settings.days.includes(day) ? settings.days.filter((d) => d !== day) : [...settings.days, day];
                    if (days.length > 0) change({ days: days.sort() });
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          <div>
            <strong>Tussen welke uren?</strong>
            <div className="setup-form">
              <select className="setup-select" value={settings.startHour} onChange={(e) => change({ startHour: Number(e.target.value) })} aria-label="Van">
                {Array.from({ length: 23 }, (_, h) => (
                  <option key={h} value={h} disabled={h >= settings.endHour}>
                    {String(h).padStart(2, "0")}:00
                  </option>
                ))}
              </select>
              <select className="setup-select" value={settings.endHour} onChange={(e) => change({ endHour: Number(e.target.value) })} aria-label="Tot">
                {Array.from({ length: 24 }, (_, i) => i + 1).map((h) => (
                  <option key={h} value={h} disabled={h <= settings.startHour}>
                    {String(h).padStart(2, "0")}:00
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <strong>Hoe vinden afspraken plaats?</strong>
            <div className="segmented" role="group" aria-label="Soort afspraak">
              {KINDS.map(([kind, label]) => (
                <button
                  key={kind}
                  className={settings.kinds.includes(kind) ? "active" : ""}
                  aria-pressed={settings.kinds.includes(kind)}
                  onClick={() => change({ kinds: settings.kinds.includes(kind) ? settings.kinds.filter((k) => k !== kind) : [...settings.kinds, kind] })}
                >
                  {label}
                </button>
              ))}
            </div>
            <small>Kies je er meer dan één, dan vraagt Klerk de bezoeker wat hij wil.</small>
            {settings.kinds.includes("office") && (
              <input className="setup-select setup-wide" value={settings.address} placeholder="Adres van je kantoor" aria-label="Adres van je kantoor" onChange={(e) => change({ address: e.target.value })} />
            )}
            {settings.kinds.includes("video") && (
              <input className="setup-select setup-wide" value={settings.videoLink} placeholder="https://meet.google.com/..." aria-label="Link naar je videogesprek" onChange={(e) => change({ videoLink: e.target.value })} />
            )}
          </div>
          <div>
            <strong>Hoe lang duurt een afspraak?</strong>
            <select className="setup-select" value={settings.minutes} onChange={(e) => change({ minutes: Number(e.target.value) })} aria-label="Duur">
              {MINUTES.map((m) => (
                <option key={m} value={m}>
                  {m} minuten
                </option>
              ))}
            </select>
          </div>
          <div>
            <strong>Wat doet Klerk met een afspraak?</strong>
            <div className="segmented" role="group" aria-label="Inplannen">
              <button className={settings.mode === "direct" ? "active" : ""} aria-pressed={settings.mode === "direct"} onClick={() => change({ mode: "direct" })}>
                Direct inplannen
              </button>
              <button className={settings.mode === "ask" ? "active" : ""} aria-pressed={settings.mode === "ask"} onClick={() => change({ mode: "ask" })}>
                Eerst aan mij vragen
              </button>
            </div>
            <small>Bij &ldquo;eerst vragen&rdquo; krijg je een bericht en zet jij de afspraak zelf in je agenda.</small>
          </div>
          <div className="setup-form">
            <button className="button button-dark" onClick={() => void save()} disabled={busy}>
              {busy ? <Loader2 size={15} className="spin" /> : "Opslaan"}
            </button>
            <button className="button button-outline" onClick={() => void disconnect()} disabled={busy}>
              Agenda ontkoppelen
            </button>
          </div>
        </div>
      )}
    </article>
  );
}

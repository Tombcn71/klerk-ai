"use client";

import { useState, useTransition, type FormEvent, type ReactNode } from "react";
import { Globe2, Loader2, MapPin, Phone, Search, X } from "lucide-react";
import { addAction, deleteAction, eventAction, followUpAction, searchAction, undoAction, updateAction, type SearchResult } from "@/app/[lang]/admin/actions";
import { hostOf, stageLabel, stageOf, type Day, type Prospect, type Stage } from "@/lib/crm";
import { CopyLink } from "./copy-link";
import { Link } from "./link";
import { Stat } from "./dashboard-views";
import { toast } from "./toast";

const dayName = (d: string) => new Intl.DateTimeFormat("nl-NL", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(`${d}T12:00:00Z`));
const moment = (at: string) => new Intl.DateTimeFormat("nl-NL", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Amsterdam" }).format(new Date(at));
const field = (form: HTMLFormElement, name: string) => String(new FormData(form).get(name) ?? "");

/** Runs a change on the server; the list refreshes by itself. */
function useChange() {
  const [busy, start] = useTransition();
  const run = (work: () => Promise<unknown>, done?: string) =>
    start(async () => {
      try {
        await work();
        if (done) toast(done);
      } catch {
        toast("Dat is niet gelukt. Probeer het nog eens.", "error");
      }
    });
  return [busy, run] as const;
}

export function CrmBoard({ links, prospects, days, today, tomorrow }: { /** Website to demo link. */ links: Record<string, string>; prospects: Prospect[]; days: Day[]; today: string; tomorrow: string }) {
  const [filter, setFilter] = useState<Stage | "alle">("alle");
  const [query, setQuery] = useState("");
  const due = prospects.filter((p) => p.followUp).sort((a, b) => a.followUp!.localeCompare(b.followUp!));
  const q = query.trim().toLowerCase();
  const shown = prospects.filter((p) => (filter === "alle" || stageOf(p) === filter) && (!q || `${p.name} ${p.city} ${p.phone} ${p.contact}`.toLowerCase().includes(q)));
  const count = (s: Stage) => prospects.filter((p) => stageOf(p) === s).length;
  const now = days[0];

  return (
    <div className="dash">
      <header className="dash-head">
        <h1>Welkom terug, Tom.</h1>
        <p>Dit heb je vandaag gedaan.</p>
      </header>

      <section className="dash-stats" aria-label="Vandaag">
        <Stat label="Gebeld" value={now.gebeld} note="vandaag" />
        <Stat label="Demo gestuurd" value={now.demo} note="vandaag" />
        <Stat label="Klant geworden" value={now.klant} note="vandaag" />
      </section>

      {due.length > 0 && (
        <section className="dash-card">
          <h2>Opvolgen ({due.length})</h2>
          <div className="crm-tiles">
            {due.map((p) => (
              <FollowUp key={p.id} p={p} link={links[hostOf(p.website)]} today={today} />
            ))}
          </div>
        </section>
      )}

      <section className="dash-card">
        <h2>Bedrijven zoeken</h2>
        <PlacesSearch />
      </section>

      <section className="dash-card crm-list">
        <h2>Mijn lijst ({prospects.length})</h2>
        <div className="crm-filter">
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Zoek in je lijst" aria-label="Zoek in je lijst" />
          <select value={filter} onChange={(e) => setFilter(e.target.value as Stage | "alle")} aria-label="Status">
            <option value="alle">Alle</option>
            {(Object.keys(stageLabel) as Stage[]).map((s) => (
              <option key={s} value={s}>
                {stageLabel[s]} ({count(s)})
              </option>
            ))}
          </select>
        </div>
        {shown.length === 0 && <p className="dash-empty">{prospects.length === 0 ? "Nog geen bedrijven. Zoek ze hierboven of voeg er zelf een toe." : "Geen bedrijven gevonden."}</p>}
        {shown.map((p) => (
          <Company key={p.id} p={p} link={links[hostOf(p.website)]} tomorrow={tomorrow} />
        ))}
        <AddOne />
      </section>

      <section className="dash-card">
        <h2>Afgelopen 7 dagen</h2>
        <table className="crm-days">
          <thead>
            <tr>
              <th>Dag</th>
              <th>Gebeld</th>
              <th>Demo</th>
              <th>Klant</th>
            </tr>
          </thead>
          <tbody>
            {days.map((d) => (
              <tr key={d.day}>
                <td>{d.day === today ? "vandaag" : dayName(d.day)}</td>
                <td>{d.gebeld}</td>
                <td>{d.demo}</td>
                <td>{d.klant}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}

function Contact({ p }: { p: { phone: string; website: string; city: string } }) {
  return (
    <p className="dash-contact">
      {p.phone && (
        <a href={`tel:${p.phone.replace(/[^\d+]/g, "")}`}>
          <Phone size={14} /> {p.phone}
        </a>
      )}
      {p.website && (
        <a href={p.website} target="_blank" rel="noopener noreferrer">
          <Globe2 size={14} /> Website
        </a>
      )}
      {p.website && <CopyLink small link={p.website} label="Kopieer website" done="Website gekopieerd." />}
      {p.city && (
        <span>
          <MapPin size={14} /> {p.city}
        </span>
      )}
    </p>
  );
}

function Steps({ p, link, busy, run, children }: { p: Prospect; link?: string; busy: boolean; run: ReturnType<typeof useChange>[1]; children?: ReactNode }) {
  return (
    <div className="crm-steps">
      <button type="button" className="button button-dark" disabled={busy} onClick={() => run(() => eventAction(p.id, "gebeld"), `${p.name}: gebeld.`)}>
        Gebeld
      </button>
      {link ? (
        <CopyLink link={link} label="Kopieer demolink" />
      ) : (
        p.website && (
          <Link className="button button-outline" to="/admin/demo" search={{ site: p.website }}>
            Demo maken
          </Link>
        )
      )}
      <button type="button" className="button button-outline" disabled={busy} onClick={() => run(() => eventAction(p.id, "demo"), `${p.name}: demo gestuurd.`)}>
        Demo gestuurd
      </button>
      {children}
    </div>
  );
}

function FollowUp({ p, link, today }: { p: Prospect; link?: string; today: string }) {
  const [busy, run] = useChange();
  const late = p.followUp! <= today;
  return (
    <article className={`crm-tile ${late ? "due" : ""}`}>
      <small>{p.followUp === today ? "Vandaag" : late ? `Sinds ${dayName(p.followUp!)}` : dayName(p.followUp!)}</small>
      <strong>{p.name}</strong>
      <Contact p={p} />
      {p.notes && <p className="crm-note">{p.notes}</p>}
      <Steps p={p} link={link} busy={busy} run={run}>
        <button type="button" className="button button-ghost" disabled={busy} onClick={() => run(() => followUpAction(p.id, null))}>
          Klaar
        </button>
      </Steps>
    </article>
  );
}

function Company({ p, link, tomorrow }: { p: Prospect; link?: string; tomorrow: string }) {
  const [busy, run] = useChange();
  const [open, setOpen] = useState(false);
  const stage = stageOf(p);
  return (
    <article className="crm-row">
      <header>
        <strong>{p.name}</strong>
        <span className={`dash-badge stage-${stage}`}>{stageLabel[stage]}</span>
      </header>
      <Contact p={p} />
      {p.notes && !open && <p className="crm-note">{p.notes}</p>}
      <Steps p={p} link={link} busy={busy} run={run}>
        {!p.followUp && (
          <button type="button" className="button button-outline" disabled={busy} onClick={() => run(() => followUpAction(p.id, tomorrow), `${p.name} staat morgen bij Opvolgen.`)}>
            Opvolgen
          </button>
        )}
        <button type="button" className="button button-ghost" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? "Sluiten" : "Meer"}
        </button>
      </Steps>
      {open && <Details p={p} busy={busy} run={run} />}
    </article>
  );
}

function Details({ p, busy, run }: { p: Prospect; busy: boolean; run: ReturnType<typeof useChange>[1] }) {
  function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = e.currentTarget;
    const day = field(f, "followUp") || null;
    run(async () => {
      await updateAction(p.id, { name: field(f, "name"), phone: field(f, "phone"), website: field(f, "website"), city: field(f, "city"), contact: field(f, "contact"), notes: field(f, "notes") });
      if (day !== p.followUp) await followUpAction(p.id, day);
    }, "Opgeslagen.");
  }
  return (
    <div className="crm-details">
      <div className="crm-steps">
        <button type="button" className="button button-outline" disabled={busy} onClick={() => run(() => eventAction(p.id, "klant"), `${p.name} is klant.`)}>
          Klant geworden
        </button>
        <button type="button" className="button button-outline" disabled={busy} onClick={() => run(() => eventAction(p.id, "geen"))}>
          Geen interesse
        </button>
      </div>
      <form className="crm-form" onSubmit={save} key={p.followUp}>
        <label className="wide">
          Notitie
          <textarea name="notes" rows={3} defaultValue={p.notes} maxLength={2000} />
        </label>
        <label>
          Opvolgen op
          <input type="date" name="followUp" defaultValue={p.followUp ?? ""} />
        </label>
        <label>
          Contactpersoon
          <input name="contact" defaultValue={p.contact} maxLength={80} />
        </label>
        <label>
          Bedrijf
          <input name="name" defaultValue={p.name} required maxLength={120} />
        </label>
        <label>
          Telefoon
          <input name="phone" type="tel" defaultValue={p.phone} maxLength={40} />
        </label>
        <label>
          Website
          <input name="website" defaultValue={p.website} maxLength={300} />
        </label>
        <label>
          Plaats
          <input name="city" defaultValue={p.city} maxLength={80} />
        </label>
        <button type="submit" className="button button-dark" disabled={busy}>
          Opslaan
        </button>
      </form>
      {p.events.length > 0 && (
        <ul className="crm-history">
          {p.events.map((e) => (
            <li key={e.id}>
              {stageLabel[e.kind]}, {moment(e.at)}
              <button type="button" disabled={busy} aria-label={`${stageLabel[e.kind]} van ${moment(e.at)} weghalen`} onClick={() => run(() => undoAction(e.id))}>
                <X size={14} />
              </button>
            </li>
          ))}
        </ul>
      )}
      <button type="button" className="crm-delete" disabled={busy} onClick={() => window.confirm(`${p.name} uit je lijst verwijderen?`) && run(() => deleteAction(p.id), "Verwijderd.")}>
        Verwijderen
      </button>
    </div>
  );
}

function PlacesSearch() {
  const [busy, run] = useChange();
  const [asked, setAsked] = useState({ what: "", where: "" });
  const [result, setResult] = useState<SearchResult | null>(null);
  const [picked, setPicked] = useState<string[]>([]);

  const search = (what: string, where: string, page?: string) =>
    run(async () => {
      const r = await searchAction(what, where, page);
      const old = page && result ? result.found : [];
      setResult({ ...r, found: [...old, ...r.found.filter((f) => !old.some((o) => o.placeId === f.placeId))] });
      if (!page) setPicked([]);
      setAsked({ what, where });
    });

  const free = result?.found.filter((f) => !f.known) ?? [];
  const add = () =>
    run(async () => {
      const n = await addAction(free.filter((f) => picked.includes(f.placeId)).map((f) => ({ placeId: f.placeId, name: f.name, phone: f.phone, website: f.website, city: f.city })));
      setResult((r) => r && { ...r, found: r.found.map((f) => (picked.includes(f.placeId) ? { ...f, known: true } : f)) });
      setPicked([]);
      toast(n === 1 ? "1 bedrijf toegevoegd." : `${n} bedrijven toegevoegd.`);
    });

  return (
    <>
      <form
        className="crm-filter"
        onSubmit={(e) => {
          e.preventDefault();
          search(field(e.currentTarget, "what"), field(e.currentTarget, "where"));
        }}
      >
        <input name="what" required maxLength={80} placeholder="Wat, bijv. administratiekantoor" aria-label="Wat zoek je" />
        <input name="where" required maxLength={80} placeholder="Waar, bijv. Utrecht" aria-label="In welke plaats" />
        <button type="submit" className="button button-dark" disabled={busy}>
          {busy ? <Loader2 size={15} className="spin" /> : <Search size={15} />} Zoeken
        </button>
      </form>
      {result?.error && (
        <p className="dash-empty" role="alert">
          {result.error}
        </p>
      )}
      {result && !result.error && result.found.length === 0 && <p className="dash-empty">Niets gevonden.</p>}
      {result && result.found.length > 0 && (
        <>
          <ul className="crm-found">
            {result.found.map((f) => (
              <li key={f.placeId}>
                <label>
                  <input
                    type="checkbox"
                    disabled={f.known}
                    checked={f.known || picked.includes(f.placeId)}
                    onChange={(e) => setPicked(e.target.checked ? [...picked, f.placeId] : picked.filter((x) => x !== f.placeId))}
                  />
                  <strong>{f.name}</strong>
                  {f.known && <span className="dash-badge">In je lijst</span>}
                </label>
                <Contact p={f} />
              </li>
            ))}
          </ul>
          <div className="crm-steps">
            <button type="button" className="button button-dark" disabled={busy || picked.length === 0} onClick={add}>
              {picked.length > 0 ? `${picked.length} toevoegen` : "Toevoegen"}
            </button>
            {free.length > picked.length && (
              <button type="button" className="button button-outline" onClick={() => setPicked(free.map((f) => f.placeId))}>
                Alles aanvinken
              </button>
            )}
            {result.next && (
              <button type="button" className="button button-ghost" disabled={busy} onClick={() => search(asked.what, asked.where, result.next!)}>
                Meer laden
              </button>
            )}
          </div>
        </>
      )}
    </>
  );
}

function AddOne() {
  const [busy, run] = useChange();
  const [open, setOpen] = useState(false);
  if (!open)
    return (
      <button type="button" className="button button-outline" onClick={() => setOpen(true)}>
        Zelf een bedrijf toevoegen
      </button>
    );
  return (
    <form
      className="crm-form"
      onSubmit={(e) => {
        e.preventDefault();
        const f = e.currentTarget;
        run(async () => {
          await addAction([{ name: field(f, "name"), phone: field(f, "phone"), website: field(f, "website"), city: field(f, "city"), notes: field(f, "notes") }]);
          setOpen(false);
        }, "Toegevoegd.");
      }}
    >
      <label>
        Bedrijf
        <input name="name" required maxLength={120} autoFocus />
      </label>
      <label>
        Telefoon
        <input name="phone" type="tel" maxLength={40} />
      </label>
      <label>
        Website
        <input name="website" maxLength={300} />
      </label>
      <label>
        Plaats
        <input name="city" maxLength={80} />
      </label>
      <label className="wide">
        Notitie
        <textarea name="notes" rows={2} maxLength={2000} />
      </label>
      <div className="crm-steps wide">
        <button type="submit" className="button button-dark" disabled={busy}>
          Toevoegen
        </button>
        <button type="button" className="button button-ghost" onClick={() => setOpen(false)}>
          Annuleren
        </button>
      </div>
    </form>
  );
}

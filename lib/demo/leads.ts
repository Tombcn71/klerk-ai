import { Resend } from "resend";
import { db, ensureLeadsTable } from "./db";
import { euro, type QuoteResult } from "./price";

export type LeadInput = {
  company: string;
  name: string;
  phone: string;
  email?: string;
  place?: string;
  floor?: string;
  preferredDay?: string;
  description?: string;
  quote?: QuoteResult | null;
  priceAccepted: boolean;
  conversation: { role: string; content: string }[];
  /** The customer's own address; without it the shared LEAD_NOTIFY_EMAIL is used. */
  notifyTo?: string;
  /** The appointment is already in the owner's calendar. */
  inCalendar?: boolean;
  /** Whose calendar it is in. The name is only filled in when the office has more than one calendar. */
  assignedTo?: string;
  assignedName?: string;
  /** That colleague gets the mail too, next to the office. */
  assignedEmail?: string;
  /** The office this request belongs to; with it the request always lands in their dashboard. */
  ownerId?: string;
  /** UTC start of the agreed appointment. */
  appointmentStart?: Date;
  /** What the customer is told about how the appointment takes place (phone, address, video link). */
  customerNote?: string;
};

/** The request as plain text: everything needed to decide whether a trip is worth it. */
export function leadText(l: LeadInput): string {
  const q = l.quote;
  const lines = [
    `Nieuwe aanvraag via de assistent van ${l.company}`,
    "",
    `Naam: ${l.name}`,
    `Telefoon: ${l.phone}`,
    l.email ? `E-mail: ${l.email}` : "",
    l.place ? `Plaats: ${l.place}` : "",
    l.floor ? `Verdieping: ${l.floor}` : "",
    l.appointmentStart || l.preferredDay ? `${l.inCalendar ? "Afspraak" : "Voorkeursdag"}: ${l.appointmentStart ? WHEN.format(l.appointmentStart) : l.preferredDay}` : "",
    l.inCalendar ? `Deze afspraak staat al in ${l.assignedName ? `de agenda van ${l.assignedName}` : "je agenda"}.` : "",
    "",
    l.priceAccepted
      ? "De klant heeft de prijs gezien en is akkoord."
      : "De klant heeft nog niet bevestigd dat de prijs akkoord is.",
  ];
  if (q && q.lines.length > 0) {
    lines.push("", "Waar het om gaat:");
    for (const line of q.lines) lines.push(`- ${line.unit ? `${line.quantity} ${line.unit}` : `${line.quantity}x`} ${line.matched}: ${line.from ? "vanaf " : ""}${euro(line.lineCents)}${line.unit && ["maand", "kwartaal", "jaar"].includes(line.unit) ? ` per ${line.unit}` : ""}`);
    if (q.travelFeeCents) lines.push(`- Voorrijkosten: ${euro(q.travelFeeCents)}`);
    if (q.totalCents > 0) lines.push(`TOTAAL EENMALIG (indicatie): ${euro(q.totalCents)}`);
    for (const r of q.recurring) lines.push(`Per ${r.per}: ${euro(r.cents)}`);
  }
  if (l.description) lines.push("", `Toelichting: ${l.description}`);
  return lines.filter((x, i, a) => x !== "" || a[i - 1] !== "").join("\n");
}

const WHEN = new Intl.DateTimeFormat("nl-NL", { timeZone: "Europe/Amsterdam", weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
const FROM = () => process.env.LEAD_FROM_EMAIL || "Klerk AI <onboarding@resend.dev>";

/** The business gets the request; the customer gets a confirmation when there is an appointment and an email address. Plain text only. */
async function notify(l: LeadInput): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  if (!key) return false;
  const resend = new Resend(key);
  const when = l.appointmentStart ? WHEN.format(l.appointmentStart) : "";
  const total = l.quote && l.quote.lines.length > 0 ? ` — ${euro(l.quote.totalCents)}` : "";
  const customerEmail = l.email && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(l.email) ? l.email : undefined;
  let ok = false;

  const to = l.notifyTo || process.env.LEAD_NOTIFY_EMAIL;
  const subject = when && l.inCalendar ? `Nieuwe afspraak: ${l.name}, ${when}` : `Nieuwe aanvraag: ${l.name}${l.place ? `, ${l.place}` : ""}${total}`;
  if (to) {
    const res = await resend.emails.send({ from: FROM(), to, replyTo: customerEmail, subject, text: leadText(l) });
    if (res.error) console.error("lead mail failed", res.error.message);
    ok = !res.error;
  }
  // The colleague whose calendar it is in, unless that is the address the office already uses.
  if (l.inCalendar && l.assignedEmail && l.assignedEmail.toLowerCase() !== to?.trim().toLowerCase()) {
    const res = await resend.emails.send({ from: FROM(), to: l.assignedEmail, replyTo: customerEmail, subject, text: leadText({ ...l, assignedName: undefined }) });
    if (res.error) console.error("colleague mail failed", res.error.message);
  }

  // Only for a real customer of ours and an appointment that really is in the calendar: never from a demo.
  if (when && customerEmail && l.ownerId && l.inCalendar) {
    const text = [
      `Hallo ${l.name.split(" ")[0]},`,
      "",
      `Je afspraak bij ${l.company} staat vast: ${when}.`,
      l.customerNote ?? "",
      "",
      l.notifyTo ? "Wil je de afspraak verzetten? Antwoord dan gewoon op deze mail." : "Wil je de afspraak verzetten? Neem dan contact op met het kantoor.",
      "",
      `Tot dan!`,
      l.company,
    ]
      .filter((x, i, a) => x !== "" || a[i - 1] !== "")
      .join("\n");
    const res = await resend.emails.send({
      from: FROM().replace(/^[^<]*</, `${l.company.replace(/[<>"]/g, "")} via Klerk <`),
      to: customerEmail,
      replyTo: l.notifyTo || undefined,
      subject: `Je afspraak bij ${l.company}: ${when}`,
      text,
    });
    if (res.error) console.error("customer mail failed", res.error.message);
  }
  return ok;
}

/**
 * Store and/or mail the request. Both are OFF unless switched on:
 * LEADS_TO_DB=1 writes to the database, RESEND_API_KEY + LEAD_NOTIFY_EMAIL send the mail.
 * Without either, the request is only logged (safe for testing the conversation).
 */
export async function saveLead(l: LeadInput): Promise<{ saved: boolean; mailed: boolean }> {
  let saved = false;
  const sql = l.ownerId || process.env.LEADS_TO_DB === "1" ? db() : null;
  if (sql) {
    try {
      await ensureLeadsTable();
      await sql`
        insert into klerk_leads
          (company, name, phone, email, place, floor, preferred_day, description, items, total_cents, price_accepted, conversation, user_id, appointment_start, in_calendar, assigned_to, assigned_name)
        values
          (${l.company}, ${l.name}, ${l.phone}, ${l.email ?? null}, ${l.place ?? null}, ${l.floor ?? null},
           ${l.preferredDay ?? null}, ${l.description ?? null},
           ${sql.json((l.quote?.lines ?? []) as never)}, ${l.quote?.totalCents ?? null}, ${l.priceAccepted},
           ${sql.json(l.conversation as never)}, ${l.ownerId ?? null}, ${l.appointmentStart ?? null}, ${Boolean(l.inCalendar)}, ${l.assignedTo ?? ""}, ${l.assignedName ?? ""})
      `;
      saved = true;
    } catch (e) {
      console.error("lead save failed", e instanceof Error ? e.message : e);
    }
  }
  let mailed = false;
  try {
    mailed = await notify(l);
  } catch (e) {
    console.error("lead mail failed", e instanceof Error ? e.message : e);
  }
  if (!saved && !mailed) console.log("LEAD (not stored, not mailed — test mode):\n" + leadText(l));
  return { saved, mailed };
}

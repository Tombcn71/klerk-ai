import Anthropic from "@anthropic-ai/sdk";
import type { Site } from "./scrape";
import { amsterdamToUtc, todayLine, type Appointment } from "./appointment";
import { book, freeSlots, named, type Booking, type Slot } from "@/lib/calendar";
import type { CalendarConnection } from "@/lib/calendar/store";
import { saveLead } from "./leads";
import { customerWebsite, KIND_LABELS, ownWebsite, SETUP } from "./instructions";
import { euro, parsePriceList, quote, type QuoteResult } from "./price";

// Sonnet for the whole product: measured at half the cost of Opus, faster, and just as accurate on prices and appointments. Override with DEMO_MODEL.
export const MODEL = process.env.DEMO_MODEL ?? "claude-sonnet-5-6";
const BETAS: Anthropic.Beta.AnthropicBeta[] = ["server-side-fallback-2026-07-01"];

let client: Anthropic | undefined;
const getClient = () => (client ??= new Anthropic());

export type DemoConfig = { name: string; greeting: string; quickReplies: string[] };

const SETUP_SCHEMA = {
  type: "object",
  properties: {
    name: { type: "string", description: "De naam van het bedrijf, zonder slogan" },
    greeting: { type: "string", description: "De begroeting: één korte zin, in de taal van de website" },
    quickReplies: {
      type: "array",
      description: "Precies 4 korte vragen die een echte klant zou stellen",
      items: { type: "string" },
    },
  },
  required: ["name", "greeting", "quickReplies"],
  additionalProperties: false,
} as const;

function textOf(content: Anthropic.Beta.BetaContentBlock[]): string {
  return content.map((b) => (b.type === "text" ? b.text : "")).join("").trim();
}

export async function buildConfig(site: Site): Promise<DemoConfig> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      return await requestConfig(site);
    } catch (e) {
      lastError = e;
      console.error(`demo config attempt ${attempt} failed:`, e instanceof Error ? e.message : e);
    }
  }
  throw lastError;
}

async function requestConfig(site: Site): Promise<DemoConfig> {
  const res = await getClient().beta.messages.create({
    model: MODEL,
    max_tokens: 6000, // thinking tokens count towards this, so keep generous headroom
    betas: BETAS,
    fallbacks: "default",
    output_config: { effort: "low", format: { type: "json_schema", schema: SETUP_SCHEMA } },
    system: SETUP,
    messages: [
      {
        role: "user",
        content: `Gevonden naam: ${site.name}\nWebsite: ${site.url}\n\n<web>\n${site.knowledge}\n</web>`,
      },
    ],
  });
  if (res.stop_reason === "refusal") throw new Error("model refused");
  if (res.stop_reason === "max_tokens") throw new Error("setup hit max_tokens");
  const raw = textOf(res.content);
  const json = raw.slice(raw.indexOf("{"), raw.lastIndexOf("}") + 1);
  const parsed = JSON.parse(json) as Partial<DemoConfig>;
  const quickReplies = (parsed.quickReplies ?? []).map((q) => String(q).trim()).filter(Boolean).slice(0, 4);
  if (!parsed.greeting || quickReplies.length === 0) throw new Error("incomplete config");
  // Safety net: a question about costs never comes first, whatever the model decided.
  const about = (q: string) => /tarie|prijs|prijz|kost|precio|tarifa|price|pricing|cost|fees|rates|honorar/i.test(q);
  quickReplies.sort((a, b) => Number(about(a)) - Number(about(b)));
  return { name: (parsed.name || site.name).trim(), greeting: parsed.greeting.trim(), quickReplies };
}

export type ChatTurn = { role: "user" | "assistant"; content: string };

export async function answer(
  name: string,
  knowledge: string,
  turns: ChatTurn[],
  kind: "demo" | "self" = "demo",
  assistant = "",
  notifyTo?: string,
  /** On a customer's real website: no demo wording. */
  live = false,
  /** The calendars of the office: Klerk then offers the times someone is really free and books them. */
  calendars: CalendarConnection[] = [],
  /** The owner of the assistant on a real website: requests are stored for them. */
  ownerId?: string,
): Promise<{ text: string; appointment?: Appointment }> {
  // What kind of appointment, how long and where is the same for the whole office.
  const office = calendars[0]?.settings;
  const kinds = office?.kinds ?? [];
  const team = calendars.length > 1;
  const colleague = { type: "string", description: "Alleen als de bezoeker zelf om een bepaalde medewerker vraagt: die naam" };
  // The rules and the website stay the same during a conversation, so they are cached; the clock goes in a block of its own after that.
  const system: Anthropic.Beta.BetaTextBlockParam[] = [
    {
      type: "text",
      text: kind === "self" ? ownWebsite(knowledge) : customerWebsite({ name, assistant, knowledge, live, hasCalendar: Boolean(office), team, kinds }),
      cache_control: { type: "ephemeral" },
    },
    ...(kind === "demo" ? [{ type: "text" as const, text: todayLine() }] : []),
  ];
  const list = parsePriceList(knowledge);
  const tools: Anthropic.Beta.BetaTool[] = [];
  if (kind === "demo" && list.items.length >= 1) {
    tools.push({
      name: "calculate_price",
      description:
        "Rekent uit wat de gekozen diensten kosten, met de eigen prijslijst van het bedrijf. " +
        "Gebruik dit voor elk bedrag dat je uitrekent. Geef elke dienst door met het aantal.",
      input_schema: {
        type: "object",
        properties: {
          items: {
            type: "array",
            items: {
              type: "object",
              properties: { name: { type: "string" }, quantity: { type: "number", minimum: 0.5, description: "Het aantal, in de eenheid van de prijs (uur, deelnemer, maand, stuk)" } },
              required: ["name"],
            },
          },
        },
        required: ["items"],
      },
    });
  }
  if (kind === "demo" && office) {
    tools.push({
      name: "check_availability",
      description: "De vrije tijden in de echte agenda van het bedrijf (Nederlandse tijd). Gebruik dit voordat je een tijd voorstelt of zegt dat iets niet kan. " +
        "Zonder datum krijg je de eerstvolgende vrije tijden; noemt de klant een dag, geef die dan mee en je krijgt alle vrije tijden van die dag.",
      input_schema: {
        type: "object",
        properties: { date: { type: "string", description: "De dag die de klant noemt, YYYY-MM-DD" }, ...(team && { colleague }) },
      },
    });
  }
  if (kind === "demo") {
    tools.push({
      name: "submit_request",
      description:
        "Geeft de aanvraag of afspraak door aan het bedrijf. Roep dit pas aan als je de naam en het telefoonnummer hebt, " +
        "en de plaats als het werk bij de klant gebeurt. Bij een prijs: pas als de klant die heeft gezien en akkoord is, of zelf om contact vraagt.",
      input_schema: {
        type: "object",
        properties: {
          name: { type: "string" },
          phone: { type: "string" },
          email: { type: "string" },
          place: { type: "string" },
          preferred_day: { type: "string" },
          meeting: { type: "string", enum: ["phone", "office", "video", "onsite"], description: "Soort afspraak" },
          start: { type: "string", description: "Begin van de afspraak, YYYY-MM-DDTHH:mm in Nederlandse tijd" },
          ...(team && { colleague }),
          duration_minutes: { type: "integer", minimum: 15, maximum: 240, description: "Standaard 30" },
          description: { type: "string", description: "Wat het bedrijf verder moet weten, in het Nederlands" },
          price_accepted: { type: "boolean" },
          items: {
            type: "array",
            items: {
              type: "object",
              properties: { name: { type: "string" }, quantity: { type: "integer", minimum: 1 } },
              required: ["name"],
            },
          },
        },
        required: ["name", "phone"],
      },
    });
  }

  const messages: Anthropic.Beta.BetaMessageParam[] = turns.map((t) => ({ role: t.role, content: t.content }));
  let lastQuote: QuoteResult | null = null;
  let appointment: Appointment | undefined;
  for (let round = 0; round < 5; round++) {
    const res = await getClient().beta.messages.create({
      model: MODEL,
      max_tokens: 3000,
      betas: BETAS,
      fallbacks: "default",
      output_config: { effort: "low" },
      cache_control: { type: "ephemeral" },
      system,
      messages,
      ...(tools.length > 0 ? { tools } : {}),
    });
    // Token usage per call, to keep an eye on the cost per conversation (no content is logged).
    if (process.env.DEMO_LOG_USAGE) console.log("USAGE " + JSON.stringify(res.usage));
    if (res.stop_reason === "refusal") throw new Error("model refused");
    if (res.stop_reason !== "tool_use") {
      const text = textOf(res.content);
      if (!text) throw new Error("empty");
      return { text, appointment };
    }
    // Run the tools and hand the results back; thinking blocks go back unchanged.
    messages.push({ role: "assistant", content: res.content });
    const results: Anthropic.Beta.BetaToolResultBlockParam[] = [];
    for (const block of res.content) {
      if (block.type !== "tool_use") continue;
      const input = block.input as Record<string, unknown>;
      let output: unknown;
      if (block.name === "calculate_price") {
        lastQuote = quote(list, (input.items as { name: string; quantity?: number }[]) ?? []);
        output = {
          lines: lastQuote.lines.map((l) => ({ item: l.matched, quantity: l.quantity, unit: l.unit ?? null, price: euro(l.lineCents), price_is_from: Boolean(l.from) })),
          recurring: lastQuote.recurring.map((r) => ({ per: r.per, total: euro(r.cents) })),
          travel_fee: lastQuote.travelFeeCents ? euro(lastQuote.travelFeeCents) : null,
          total: euro(lastQuote.totalCents),
          not_found_ask_customer: lastQuote.unknown,
        };
      } else if (block.name === "check_availability" && office) {
        try {
          const say = (list: Slot[]) => list.map((x) => ({ start: x.start, say: x.label }));
          const date = /^\d{4}-\d{2}-\d{2}$/.test(String(input.date ?? "")) ? String(input.date) : undefined;
          const asked = team ? String(input.colleague ?? "").trim() : "";
          const wanted = asked ? named(calendars, asked) : [];
          const who = wanted.length > 0 ? wanted : calendars;
          const onDay = date ? await freeSlots(who, { date }) : [];
          const slots = onDay.length > 0 ? onDay : await freeSlots(who);
          output = slots.length > 0 ? { ...(date && onDay.length === 0 && { note: `Op ${date} is niets vrij; dit zijn de eerstvolgende vrije tijden.` }), ...(asked && wanted.length === 0 && { colleague_note: `Van ${asked} is geen agenda bekend. Dit zijn de vrije tijden van andere collega's; zeg dat eerlijk en geef de naam wel door.` }), slots: say(slots) } : { slots: [], note: "Geen vrije tijden in de komende twee weken; bied aan dat het bedrijf contact opneemt." };
        } catch (e) {
          console.error("availability failed", e instanceof Error ? e.message : e);
          output = { error: "De agenda is even niet bereikbaar; neem de aanvraag op en zeg dat het bedrijf een tijd bevestigt." };
        }
      } else if (block.name === "submit_request") {
        const items = (input.items as { name: string; quantity?: number }[] | undefined) ?? [];
        const q = items.length > 0 && list.items.length > 0 ? quote(list, items) : lastQuote;
        const startMs = input.start ? amsterdamToUtc(String(input.start)) : null;
        const picked = String(input.meeting ?? "") as keyof typeof KIND_LABELS;
        const meetingKind = kinds.includes(picked) ? picked : kinds.length === 1 ? kinds[0] : undefined;
        const asked = team ? String(input.colleague ?? "").trim().slice(0, 60) : "";
        const wanted = asked ? named(calendars, asked) : [];
        // Everyone uses their own video link; whoever has not filled one in yet borrows that of a colleague.
        const placeOf = (c?: CalendarConnection) =>
          meetingKind === "office" ? office?.address : meetingKind === "video" ? c?.settings.videoLink || calendars.find((x) => x.settings.videoLink)?.settings.videoLink : meetingKind === "onsite" && input.place ? String(input.place) : undefined;
        const phoneText = String(input.phone ?? "");
        const ownerNote = (where?: string) => [meetingKind ? `Soort afspraak: ${KIND_LABELS[meetingKind]}${meetingKind === "phone" ? ` (bel de klant op ${phoneText})` : where ? `: ${where}` : ""}` : "", asked ? `Gevraagd naar: ${asked}` : ""].filter(Boolean).join("\n");
        const customerText = (where?: string) =>
          !meetingKind
          ? ""
          : meetingKind === "phone"
            ? `Telefonisch: je wordt gebeld op ${phoneText}.`
            : meetingKind === "video"
              ? `Videogesprek: ${where}`
              : `${KIND_LABELS[meetingKind]}${where ? `: ${where}` : ""}`;
        let booking: Booking | { state: "failed" } = { state: "none" };
        if (startMs !== null && startMs > Date.now() && office) {
          const minutes = Math.min(240, Math.max(15, Number(input.duration_minutes) || office.minutes));
          try {
            booking = await book(wanted.length > 0 ? wanted : calendars, startMs, startMs + minutes * 60000, (c) => ({
              title: `${String(input.name ?? "Klant")}: afspraak via Klerk`,
              details: [ownerNote(placeOf(c)), `Telefoon: ${String(input.phone ?? "")}`, input.email ? `E-mail: ${String(input.email)}` : "", input.description ? String(input.description) : ""].filter(Boolean).join("\n"),
              location: placeOf(c) || (input.place ? String(input.place) : undefined),
            }));
          } catch (e) {
            console.error("booking failed", e instanceof Error ? e.message : e);
            booking = { state: "failed" };
          }
        }
        const booked = booking.state;
        const by = booking.state === "booked" ? booking.by : undefined;
        const where = placeOf(by);
        const forOwner = ownerNote(where);
        const forCustomer = customerText(where);
        if (booked === "taken") {
          output = { ok: false, error: "Deze tijd is net bezet. Bied andere vrije tijden aan (gebruik check_availability)." };
          results.push({ type: "tool_result", tool_use_id: block.id, content: JSON.stringify(output) });
          continue;
        }
        const r = await saveLead({
          company: name,
          name: String(input.name ?? ""),
          phone: String(input.phone ?? ""),
          email: input.email ? String(input.email) : undefined,
          place: input.place ? String(input.place) : undefined,
          preferredDay: input.start ? `${String(input.start).replace("T", " ")}${input.preferred_day ? ` (${String(input.preferred_day)})` : ""}` : input.preferred_day ? String(input.preferred_day) : undefined,
          description: [forOwner, input.description ? String(input.description) : ""].filter(Boolean).join("\n") || undefined,
          quote: q,
          priceAccepted: Boolean(input.price_accepted),
          conversation: turns,
          notifyTo,
          customerNote: forCustomer || undefined,
          inCalendar: booked === "booked",
          assignedTo: by?.userId,
          assignedName: team ? by?.name : undefined,
          assignedEmail: team ? by?.email : undefined,
          ownerId: calendars[0]?.officeId ?? ownerId,
          appointmentStart: startMs !== null && startMs > Date.now() && booked !== "failed" ? new Date(startMs) : undefined,
        });
        // On a real website the card only appears for an appointment that is really in the calendar; a demo shows it as an example.
        if (startMs !== null && startMs > Date.now() && (booked === "booked" || !live)) {
          const minutes = Math.min(240, Math.max(15, Number(input.duration_minutes) || 30));
          appointment = {
            title: `Afspraak bij ${name}`,
            start: new Date(startMs).toISOString(),
            end: new Date(startMs + minutes * 60000).toISOString(),
            details: [forCustomer, String(input.description ?? "")].filter(Boolean).join("\n").slice(0, 300),
            location: where || (input.place ? String(input.place) : undefined),
          };
        }
        output =
          live && startMs !== null && booked !== "booked"
            ? { ok: true, stored: r.saved, note: "De aanvraag is opgeslagen, maar de tijd staat nog NIET in de agenda. Bevestig de tijd niet: zeg in één zin dat het bedrijf die snel bevestigt." }
            : { ok: true, stored: r.saved, mailed: r.mailed, note: "Doorgegeven. Bevestig het aan de klant in één korte zin." };
      } else {
        output = { error: "unknown tool" };
      }
      results.push({ type: "tool_result", tool_use_id: block.id, content: JSON.stringify(output) });
    }
    messages.push({ role: "user", content: results });
  }
  throw new Error("too many tool rounds");
}

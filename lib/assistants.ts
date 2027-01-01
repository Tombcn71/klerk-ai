import { randomBytes } from "node:crypto";
import { db } from "@/lib/demo/db";
import type { DemoData } from "@/lib/demo/types";
import { documentsText } from "@/lib/files";

export type Position = "left" | "right";

const MAX_GREETING = 200;
/** The dashboard shrinks a picture to a small square first, so anything larger did not come from there. */
const MAX_PHOTO = 80_000;
/** Empty (no picture) or a small JPEG. */
export const validPhoto = (v: string) => v === "" || (v.length <= MAX_PHOTO && /^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+={0,2}$/.test(v));

export type Assistant = {
  id: string;
  officeId: string;
  /** Public key in the script tag; says which assistant to show, nothing more. */
  key: string;
  siteUrl: string;
  /** Name shown on the button ("Stel {name} een vraag"); empty means Klerk. */
  assistantName: string;
  position: Position;
  /** The first thing visitors read; empty means the greeting Klerk wrote while reading the website (data.greeting). */
  greeting: string;
  /** A small square picture as a data URL, shown in the button and the chat; empty means the sparkles. */
  photo: string;
  /** When the widget was first loaded on a website other than ours. */
  installedAt: Date | null;
  /** One line per service: "Jaarrekening eenmanszaak: € 450". Added to what Klerk knows. */
  prices: string;
  /** Where requests and appointments are mailed. */
  notifyEmail: string;
  data: DemoData;
};

let ready: Promise<void> | undefined;

function ensureTable(): Promise<void> {
  const sql = db();
  if (!sql) return Promise.resolve();
  return (ready ??= sql`
    create table if not exists klerk_assistants (
      id uuid primary key default gen_random_uuid(),
      user_id text not null,
      public_key text not null unique,
      site_url text not null,
      assistant_name text not null default '',
      position text not null default 'right',
      data jsonb not null,
      created_at timestamptz not null default now(),
      updated_at timestamptz not null default now()
    )
  `
    .then(() => sql`alter table klerk_assistants add column if not exists prices text not null default ''`)
    .then(() => sql`alter table klerk_assistants add column if not exists notify_email text not null default ''`)
    .then(() => sql`alter table klerk_assistants add column if not exists greeting text not null default ''`)
    .then(() => sql`alter table klerk_assistants add column if not exists photo text not null default ''`)
    .then(() => sql`alter table klerk_assistants add column if not exists installed_at timestamptz`)
    .then(() => undefined)
    .catch((e) => {
      ready = undefined; // a failed connection must not be remembered: the next request tries again
      throw e;
    }));
}

type Row = {
  id: string;
  user_id: string;
  public_key: string;
  site_url: string;
  assistant_name: string;
  position: string;
  greeting: string;
  photo: string;
  installed_at: Date | null;
  prices: string;
  notify_email: string;
  data: DemoData;
};

const toAssistant = (r: Row): Assistant => ({
  id: r.id,
  officeId: r.user_id,
  key: r.public_key,
  siteUrl: r.site_url,
  assistantName: r.assistant_name,
  position: r.position === "left" ? "left" : "right",
  greeting: r.greeting ?? "",
  photo: r.photo ?? "",
  installedAt: r.installed_at ?? null,
  prices: r.prices ?? "",
  notifyEmail: r.notify_email ?? "",
  data: r.data,
});

/** What the dashboard shows and edits; never the knowledge itself. */
export const assistantView = (a: Assistant) => ({
  key: a.key,
  siteUrl: a.siteUrl,
  name: a.data.site.name,
  assistantName: a.assistantName,
  position: a.position,
  greeting: a.greeting,
  defaultGreeting: a.data.greeting,
  photo: a.photo,
  installed: a.installedAt !== null,
  prices: a.prices,
  notifyEmail: a.notifyEmail,
});
export type AssistantView = ReturnType<typeof assistantView>;

// Short readable key without look-alike characters.
const ALPHABET = "abcdefghjkmnpqrstuvwxyz23456789";
const newKey = () => "kl_" + Array.from(randomBytes(12), (b) => ALPHABET[b % ALPHABET.length]).join("");

export async function getAssistantForOffice(officeId: string): Promise<Assistant | null> {
  const sql = db();
  if (!sql) return null;
  await ensureTable();
  const [row] = await sql<Row[]>`select * from klerk_assistants where user_id = ${officeId} order by created_at limit 1`;
  return row ? toAssistant(row) : null;
}

export async function getAssistantByKey(key: string): Promise<Assistant | null> {
  const sql = db();
  if (!sql || !/^kl_[a-z0-9]{12}$/.test(key)) return null;
  await ensureTable();
  const [row] = await sql<Row[]>`select * from klerk_assistants where public_key = ${key}`;
  return row ? toAssistant(row) : null;
}

/** Creates the office's assistant, or rebuilds it from a (new) website while keeping the key and the settings. */
export async function saveAssistant(officeId: string, siteUrl: string, data: DemoData): Promise<Assistant> {
  const sql = db();
  if (!sql) throw new Error("no database");
  await ensureTable();
  const existing = await getAssistantForOffice(officeId);
  if (existing) {
    const [row] = await sql<Row[]>`
      update klerk_assistants set site_url = ${siteUrl}, data = ${sql.json(data as never)}, updated_at = now()
      where id = ${existing.id} returning *`;
    return toAssistant(row);
  }
  const [row] = await sql<Row[]>`
    insert into klerk_assistants (user_id, public_key, site_url, data)
    values (${officeId}, ${newKey()}, ${siteUrl}, ${sql.json(data as never)}) returning *`;
  return toAssistant(row);
}

export async function updateSettings(officeId: string, settings: { assistantName?: string; position?: Position; greeting?: string; photo?: string; prices?: string; notifyEmail?: string }): Promise<void> {
  const sql = db();
  if (!sql) return;
  await ensureTable();
  if (settings.assistantName !== undefined)
    await sql`update klerk_assistants set assistant_name = ${settings.assistantName.slice(0, 40)}, updated_at = now() where user_id = ${officeId}`;
  if (settings.position)
    await sql`update klerk_assistants set position = ${settings.position}, updated_at = now() where user_id = ${officeId}`;
  if (settings.greeting !== undefined)
    await sql`update klerk_assistants set greeting = ${settings.greeting.slice(0, MAX_GREETING)}, updated_at = now() where user_id = ${officeId}`;
  if (settings.photo !== undefined)
    await sql`update klerk_assistants set photo = ${settings.photo}, updated_at = now() where user_id = ${officeId}`;
  if (settings.prices !== undefined)
    await sql`update klerk_assistants set prices = ${settings.prices.slice(0, 6000)}, updated_at = now() where user_id = ${officeId}`;
  if (settings.notifyEmail !== undefined)
    await sql`update klerk_assistants set notify_email = ${settings.notifyEmail.slice(0, 200)}, updated_at = now() where user_id = ${officeId}`;
}

/** The widget was loaded on the customer's website: that step is done. */
export async function markInstalled(id: string): Promise<void> {
  const sql = db();
  if (!sql) return;
  await sql`update klerk_assistants set installed_at = now() where id = ${id} and installed_at is null`;
}

/** Everything Klerk knows. The owner's own prices and documents come first, the website after: if it ever has to be cut, the website goes. */
export async function knowledgeFor(a: Assistant): Promise<string> {
  const own = [a.prices.trim() ? `Prijzen:\n${a.prices.trim()}` : "", await documentsText(a.officeId)].filter(Boolean).join("\n\n");
  return own ? `${own}\n\nWebsite:\n${a.data.knowledge}` : a.data.knowledge;
}

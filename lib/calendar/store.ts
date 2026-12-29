import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";
import { db } from "@/lib/demo/db";

export type Provider = "google" | "microsoft";
export type Mode = "direct" | "ask";

export type CalendarSettings = {
  /** 1 = Monday … 7 = Sunday */
  days: number[];
  startHour: number;
  endHour: number;
  minutes: number;
  mode: Mode;
  /** How appointments take place; empty = not set yet. */
  kinds: MeetingKind[];
  address: string;
  videoLink: string;
};

export type MeetingKind = "phone" | "office" | "video" | "onsite";
export const MEETING_KINDS: MeetingKind[] = ["phone", "office", "video", "onsite"];

export const DEFAULT_SETTINGS: CalendarSettings = { days: [1, 2, 3, 4, 5], startHour: 9, endHour: 17, minutes: 30, mode: "direct", kinds: [], address: "", videoLink: "" };

export type CalendarConnection = {
  userId: string;
  provider: Provider;
  /** The account that was connected, shown to the owner. */
  account: string;
  refreshToken: string;
  settings: CalendarSettings;
};

// Tokens are stored encrypted; the key comes from the environment (falls back to a secret the app already has).
const key = () => createHash("sha256").update(process.env.CALENDAR_TOKEN_SECRET || process.env.CLERK_SECRET_KEY || "").digest();

function seal(text: string): string {
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", key(), iv);
  const body = Buffer.concat([c.update(text, "utf8"), c.final()]);
  return [iv, c.getAuthTag(), body].map((b) => b.toString("base64")).join(".");
}

function open(sealed: string): string {
  const [iv, tag, body] = sealed.split(".").map((p) => Buffer.from(p, "base64"));
  const d = createDecipheriv("aes-256-gcm", key(), iv);
  d.setAuthTag(tag);
  return Buffer.concat([d.update(body), d.final()]).toString("utf8");
}

let ready: Promise<void> | undefined;
function ensureTable(): Promise<void> {
  const sql = db();
  if (!sql) return Promise.resolve();
  return (ready ??= sql`
    create table if not exists klerk_calendars (
      user_id text primary key,
      provider text not null,
      account text not null default '',
      refresh_token text not null,
      settings jsonb not null,
      updated_at timestamptz not null default now()
    )
  `.then(() => undefined)
    .catch((e) => {
      ready = undefined; // a failed connection must not be remembered: the next request tries again
      throw e;
    }));
}

type Row = { user_id: string; provider: Provider; account: string; refresh_token: string; settings: Partial<CalendarSettings> };

export async function getConnection(userId: string): Promise<CalendarConnection | null> {
  const sql = db();
  if (!sql) return null;
  await ensureTable();
  const [row] = await sql<Row[]>`select * from klerk_calendars where user_id = ${userId}`;
  if (!row) return null;
  try {
    return {
      userId: row.user_id,
      provider: row.provider,
      account: row.account,
      refreshToken: open(row.refresh_token),
      settings: { ...DEFAULT_SETTINGS, ...row.settings },
    };
  } catch {
    return null; // sealed with another key: treat as not connected
  }
}

export async function saveConnection(userId: string, provider: Provider, account: string, refreshToken: string): Promise<void> {
  const sql = db();
  if (!sql) throw new Error("no database");
  await ensureTable();
  const existing = await getConnection(userId);
  await sql`
    insert into klerk_calendars (user_id, provider, account, refresh_token, settings)
    values (${userId}, ${provider}, ${account}, ${seal(refreshToken)}, ${sql.json((existing?.settings ?? DEFAULT_SETTINGS) as never)})
    on conflict (user_id) do update set provider = excluded.provider, account = excluded.account,
      refresh_token = excluded.refresh_token, updated_at = now()`;
}

/** Stores a renewed token, unless the owner disconnected or connected another account in the meantime. */
export async function renewToken(c: CalendarConnection, refreshToken: string): Promise<void> {
  const sql = db();
  if (!sql) return;
  const current = await getConnection(c.userId);
  if (current?.provider !== c.provider || current.refreshToken !== c.refreshToken) return;
  await sql`update klerk_calendars set refresh_token = ${seal(refreshToken)} where user_id = ${c.userId} and provider = ${c.provider}`;
}

export async function saveSettings(userId: string, settings: CalendarSettings): Promise<void> {
  const sql = db();
  if (!sql) return;
  await ensureTable();
  await sql`update klerk_calendars set settings = ${sql.json(settings as never)}, updated_at = now() where user_id = ${userId}`;
}

export async function deleteConnection(userId: string): Promise<void> {
  const sql = db();
  if (!sql) return;
  await ensureTable();
  await sql`delete from klerk_calendars where user_id = ${userId}`;
}

/** Cleans settings coming from the browser. */
export function cleanSettings(raw: unknown): CalendarSettings | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const days = Array.isArray(r.days) ? [...new Set(r.days.map(Number).filter((d) => Number.isInteger(d) && d >= 1 && d <= 7))].sort() : null;
  const startHour = Number(r.startHour);
  const endHour = Number(r.endHour);
  const minutes = Number(r.minutes);
  if (!days || days.length === 0 || !Number.isInteger(startHour) || !Number.isInteger(endHour) || startHour < 0 || endHour > 24 || startHour >= endHour) return null;
  if (![15, 30, 45, 60, 90, 120].includes(minutes)) return null;
  const kinds = Array.isArray(r.kinds) ? MEETING_KINDS.filter((k) => (r.kinds as unknown[]).includes(k)) : [];
  const address = typeof r.address === "string" ? r.address.trim().slice(0, 200) : "";
  const videoLink = typeof r.videoLink === "string" ? r.videoLink.trim().slice(0, 300) : "";
  if (kinds.includes("office") && !address) return null;
  if (kinds.includes("video") && !/^https:\/\/\S+$/.test(videoLink)) return null;
  return { days, startHour, endHour, minutes, mode: r.mode === "ask" ? "ask" : "direct", kinds, address, videoLink };
}

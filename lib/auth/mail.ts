import { Resend } from "resend";

type Mail = { to: string; subject: string; lines: string[]; button: { label: string; url: string }; after?: string };

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** A name typed by someone else, safe to put in a mail: one short line, no links. */
export const plainName = (s: string) =>
  s.replace(/[\r\n\t<>"]/g, " ").replace(/\S*(:\/\/|www\.|\.[a-z]{2,}\/)\S*/gi, "").replace(/\s+/g, " ").trim().slice(0, 60);

/** Account mails (confirm, new password, invitation) use the same verified domain as the request mails. */
const from = () => {
  const domain = process.env.LEAD_FROM_EMAIL?.match(/@([^\s>]+)/)?.[1];
  return domain ? `Klerk AI <account@${domain}>` : "Klerk AI <onboarding@resend.dev>";
};

export async function sendAccountMail({ to, subject, lines, button, after }: Mail): Promise<void> {
  const text = [...lines, "", `${button.label}: ${button.url}`, "", after ?? "", "", "Klerk AI"].filter((x, i, a) => x !== "" || a[i - 1] !== "").join("\n");
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    // Only on a developer's computer: a link that logs someone in must never end up in the live logs.
    if (process.env.NODE_ENV !== "production") console.log(`ACCOUNT MAIL (not sent) to ${to}: ${subject}\n${text}`);
    else console.error("account mail not sent: RESEND_API_KEY is missing");
    return;
  }
  const html = `<!doctype html><html lang="nl"><head><meta charset="utf-8"><style>
body{font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.6;color:#1b2b24}
.button{display:inline-block;padding:12px 22px;border-radius:7px;background:#14402f;color:#ffffff;text-decoration:none}
.small{font-size:14px;color:#5b6b64}
</style></head><body>${lines.map((l) => `<p>${esc(l)}</p>`).join("")}<p><a class="button" href="${esc(button.url)}">${esc(button.label)}</a></p>${after ? `<p class="small">${esc(after)}</p>` : ""}<p>Klerk AI</p></body></html>`;
  const res = await new Resend(key).emails.send({ from: from(), to, replyTo: "info@klerkai.nl", subject, text, html });
  if (res.error) console.error("account mail failed", res.error.message);
}

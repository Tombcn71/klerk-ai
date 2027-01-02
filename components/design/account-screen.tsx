"use client";

import { useActionState, useState, type FormEvent, type ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { adminLoginAction } from "@/app/[lang]/admin/actions";
import { authClient } from "@/lib/auth/client";
import { Link } from "./link";
import { GoogleLogo, MicrosoftLogo } from "./provider-logos";

type Provider = "google" | "microsoft";

/** The frame around every account screen: just the form, centred. */
export function AccountFrame({ title, lead, middle = false, children }: { title: ReactNode; lead?: ReactNode; /** In the middle of the screen, from top to bottom too. */ middle?: boolean; children: ReactNode }) {
  return (
    <div className="site-shell">
      <main className={`account-page container ${middle ? "account-middle" : ""}`}>
        <Link to="/" className="text-link">
          <ArrowLeft size={15} />
          Terug naar Klerk AI
        </Link>
        <div className="account-grid account-single">
          <div>
            <h1>{title}</h1>
            {lead && <p className="account-lead">{lead}</p>}
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}

const FAILED = "Dat lukte niet. Probeer het over een minuut opnieuw.";

const MESSAGES: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: "Dit e-mailadres of wachtwoord klopt niet.",
  INVALID_EMAIL: "Dit e-mailadres klopt niet.",
  EMAIL_NOT_VERIFIED: "Bevestig eerst je e-mailadres. We hebben je net een nieuwe mail gestuurd.",
  PASSWORD_TOO_SHORT: "Kies een wachtwoord van minstens 8 tekens.",
  PASSWORD_TOO_LONG: "Dit wachtwoord is te lang.",
  INVALID_TOKEN: "Deze link is verlopen. Vraag een nieuwe aan.",
};
const message = (e: { code?: string; status?: number }) => (e.status === 429 ? "Te vaak geprobeerd. Wacht een minuut en probeer het opnieuw." : (MESSAGES[e.code ?? ""] ?? FAILED));

/** What Google, Microsoft or a mail link says when it brings someone back to the login page. */
const RETURNED: Record<string, string> = {
  TOKEN_EXPIRED: "Deze link is verlopen. Log in, dan sturen we je een nieuwe.",
  INVALID_TOKEN: "Deze link werkt niet meer. Log in, dan sturen we je een nieuwe.",
  account_not_linked: "Je hebt al een account met dit e-mailadres. Log in met je wachtwoord.",
  email_not_verified: "We hebben je een mail gestuurd. Bevestig je e-mailadres om verder te gaan.",
  access_denied: "Het inloggen is afgebroken.",
};

export function AccountScreen({
  mode,
  next,
  google,
  microsoft,
  returned,
  invited,
  started,
}: {
  mode: "login" | "signup";
  /** Where to go after signing in; already checked to be on this site. */
  next: string;
  google: boolean;
  microsoft: boolean;
  /** Error code from an earlier step. */
  returned?: string;
  invited?: boolean;
  /** Just left their payment details: what Stripe already knows is filled in. */
  started?: { email: string; name: string };
}) {
  const [busy, setBusy] = useState<Provider | "form" | null>(null);
  const [error, setError] = useState(returned ? (RETURNED[returned] ?? FAILED) : "");
  const [sentTo, setSentTo] = useState("");
  const search = { redirect_url: next };
  // Back through the login page: signed in it sends on to `next`, otherwise it shows what went wrong.
  const back = `/inloggen?redirect_url=${encodeURIComponent(next)}`;

  async function social(provider: Provider) {
    setBusy(provider);
    setError("");
    const { error: e } = await authClient.signIn.social({ provider, callbackURL: next, errorCallbackURL: back });
    if (e) {
      setError(message(e));
      setBusy(null);
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email")).trim();
    const password = String(form.get("password"));
    setBusy("form");
    setError("");
    if (mode === "signup") {
      const { error: e } = await authClient.signUp.email({ name: String(form.get("name")).trim(), email, password, callbackURL: back });
      if (e) setError(message(e));
      else setSentTo(email);
      setBusy(null);
      return;
    }
    const { error: e } = await authClient.signIn.email({ email, password, callbackURL: back });
    if (e) {
      setError(message(e));
      setBusy(null);
      return;
    }
    window.location.assign(next);
  }

  if (sentTo) {
    return (
      <AccountFrame title={<>Bijna <em>klaar.</em></>} lead={<>We hebben een mail gestuurd naar <strong>{sentTo}</strong>. Klik daarin op de knop om je e-mailadres te bevestigen.</>}>
        <p className="account-switch">Geen mail? Kijk ook bij je ongewenste e-mail.</p>
      </AccountFrame>
    );
  }

  return (
    <AccountFrame
      title={started ? <>Je bent <em>binnen.</em></> : mode === "login" ? <>Welkom <em>terug.</em></> : <>Aangenaam, ik ben <em>Klerk.</em></>}
      lead={started ? "Je 14 dagen gratis zijn begonnen. Kies nog een wachtwoord, daarmee log je voortaan in." : invited ? "Maak een account met het e-mailadres waarop je bent uitgenodigd." : undefined}
    >
      <div className="login-card">
        {google && (
          <button type="button" className="button button-outline" disabled={busy !== null} onClick={() => social("google")}>
            <GoogleLogo /> Doorgaan met Google
          </button>
        )}
        {microsoft && (
          <button type="button" className="button button-outline" disabled={busy !== null} onClick={() => social("microsoft")}>
            <MicrosoftLogo /> Doorgaan met Microsoft
          </button>
        )}
        {(google || microsoft) && <p className="login-or">of</p>}
        <form onSubmit={submit}>
          {mode === "signup" && (
            <label className="field-label">
              Naam
              <input name="name" autoComplete="name" required maxLength={80} defaultValue={started?.name} />
            </label>
          )}
          <label className="field-label">
            E-mailadres
            <input name="email" type="email" autoComplete="email" required maxLength={200} defaultValue={started?.email} />
          </label>
          <label className="field-label">
            Wachtwoord
            <input name="password" type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} required minLength={mode === "signup" ? 8 : undefined} maxLength={128} />
            {mode === "signup" && <small>Minstens 8 tekens</small>}
          </label>
          {error && <p className="login-error" role="alert">{error}</p>}
          <button type="submit" className="button button-dark" disabled={busy !== null}>
            {mode === "login" ? "Inloggen" : started ? "Naar mijn dashboard" : "Account maken"}
          </button>
        </form>
        {mode === "login" && (
          <Link to="/wachtwoord-vergeten" className="login-forgot">
            Wachtwoord vergeten?
          </Link>
        )}
      </div>
      <p className="account-switch">
        {mode === "login" ? "Nog geen account? " : "Heb je al een account? "}
        <Link to={mode === "signup" ? "/inloggen" : invited ? "/aanmelden" : "/prijzen"} search={mode === "signup" || invited ? search : undefined}>
          {mode === "signup" ? "Inloggen" : invited ? "Aanmelden" : "Probeer 14 dagen gratis"}
        </Link>
      </p>
      {mode === "signup" && (
        <p className="account-legal">
          Door je aan te melden ga je akkoord met onze <Link to="/voorwaarden">voorwaarden</Link> en <Link to="/privacy">privacyverklaring</Link>.
        </p>
      )}
    </AccountFrame>
  );
}

/** One password, no account: see ADMIN_PASSWORD. */
export function AdminLogin({ ready }: { ready: boolean }) {
  const [error, action, busy] = useActionState(adminLoginAction, "");
  return (
    <AccountFrame title={<>Hallo <em>Tom.</em></>} middle>
      <div className="login-card">
        {ready ? (
          <form action={action}>
            <label className="field-label">
              Wachtwoord
              <input name="password" type="password" autoComplete="current-password" required maxLength={200} autoFocus />
            </label>
            {error && <p className="login-error" role="alert">{error}</p>}
            <button type="submit" className="button button-dark" disabled={busy}>
              Inloggen
            </button>
          </form>
        ) : (
          <p>Zet eerst ADMIN_PASSWORD in je instellingen, minstens 12 tekens.</p>
        )}
      </div>
    </AccountFrame>
  );
}

export function ForgotPassword() {
  const [state, setState] = useState<"idle" | "busy" | "sent">("idle");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = String(new FormData(event.currentTarget).get("email")).trim();
    setState("busy");
    setError("");
    const { error: e } = await authClient.requestPasswordReset({ email, redirectTo: "/wachtwoord-herstellen" });
    if (e) setError(message(e));
    setState(e ? "idle" : "sent");
  }

  return (
    <AccountFrame
      title={<>Wachtwoord <em>vergeten?</em></>}
      lead={state === "sent" ? "Is dit e-mailadres bij ons bekend, dan krijg je een mail met een link om een nieuw wachtwoord te kiezen." : "Vul je e-mailadres in. Je krijgt een link om een nieuw wachtwoord te kiezen."}
    >
      {state !== "sent" && (
        <div className="login-card">
          <form onSubmit={submit}>
            <label className="field-label">
              E-mailadres
              <input name="email" type="email" autoComplete="email" required maxLength={200} />
            </label>
            {error && <p className="login-error" role="alert">{error}</p>}
            <button type="submit" className="button button-dark" disabled={state === "busy"}>
              Stuur de link
            </button>
          </form>
        </div>
      )}
      <p className="account-switch">
        <Link to="/inloggen">Terug naar inloggen</Link>
      </p>
    </AccountFrame>
  );
}

export function NewPassword({ token }: { token?: string }) {
  const [state, setState] = useState<"idle" | "busy" | "done" | "expired">(token ? "idle" : "expired");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setState("busy");
    setError("");
    const { error: e } = await authClient.resetPassword({ newPassword: String(new FormData(event.currentTarget).get("password")), token });
    if (e?.code === "INVALID_TOKEN") return setState("expired");
    if (e) setError(message(e));
    setState(e ? "idle" : "done");
  }

  if (state === "expired" || state === "done") {
    return (
      <AccountFrame
        title={state === "done" ? <>Dat is <em>gelukt.</em></> : <>Link <em>verlopen.</em></>}
        lead={state === "done" ? "Je kunt nu inloggen met je nieuwe wachtwoord." : "Vraag een nieuwe link aan om je wachtwoord te kiezen."}
      >
        <p className="account-switch">
          {state === "done" ? <Link to="/inloggen">Inloggen</Link> : <Link to="/wachtwoord-vergeten">Nieuwe link aanvragen</Link>}
        </p>
      </AccountFrame>
    );
  }
  return (
    <AccountFrame title={<>Nieuw <em>wachtwoord.</em></>}>
      <div className="login-card">
        <form onSubmit={submit}>
          <label className="field-label">
            Nieuw wachtwoord
            <input name="password" type="password" autoComplete="new-password" required minLength={8} maxLength={128} />
            <small>Minstens 8 tekens</small>
          </label>
          {error && <p className="login-error" role="alert">{error}</p>}
          <button type="submit" className="button button-dark" disabled={state === "busy"}>
            Opslaan
          </button>
        </form>
      </div>
    </AccountFrame>
  );
}

export function InvitationScreen({ email, company, invitations, hasOffice }: { email: string; /** Whose Klerk it is; empty while no website has been read. */ company: string; invitations: { id: string; inviter: string; inviterEmail: string }[]; hasOffice: boolean }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const first = invitations[0];

  async function answer(accept: boolean) {
    setBusy(true);
    setError("");
    const body = { invitationId: first.id };
    const { error: e } = accept ? await authClient.organization.acceptInvitation(body) : await authClient.organization.rejectInvitation(body);
    if (!e) return window.location.assign("/dashboard");
    setError(e.code === "HAS_OWN_KLERK" ? "Dit e-mailadres heeft al een eigen Klerk. Vraag je collega om een ander e-mailadres uit te nodigen." : message(e));
    setBusy(false);
  }

  async function signOut() {
    await authClient.signOut();
    window.location.assign("/inloggen?redirect_url=/uitnodiging");
  }

  if (!first) {
    return (
      <AccountFrame title={<>Geen <em>uitnodiging.</em></>} lead={<>Voor <strong>{email}</strong> staat geen uitnodiging klaar.</>}>
        <p className="account-switch">
          {hasOffice && <><Link to="/dashboard">Naar het dashboard</Link> · </>}
          <button type="button" onClick={signOut}>Met een ander e-mailadres inloggen</button>
        </p>
      </AccountFrame>
    );
  }
  return (
    <AccountFrame title={<>Samen met <em>Klerk.</em></>} lead={<><strong>{first.inviter}</strong> ({first.inviterEmail}) nodigt je uit voor Klerk{company && <> van <strong>{company}</strong></>}. Jullie zien dezelfde aanvragen en instellingen.</>}>
      <div className="login-card">
        {error && <p className="login-error" role="alert">{error}</p>}
        <button type="button" className="button button-dark" disabled={busy} onClick={() => answer(true)}>
          Uitnodiging accepteren
        </button>
        <button type="button" className="button button-outline" disabled={busy} onClick={() => answer(false)}>
          Weigeren
        </button>
      </div>
    </AccountFrame>
  );
}

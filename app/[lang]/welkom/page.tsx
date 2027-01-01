import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { AccountFrame, AccountScreen } from "@/components/design/account-screen";
import { Link } from "@/components/design/link";
import { googleLogin, microsoftLogin } from "@/lib/auth/server";
import { viewer } from "@/lib/auth/session";
import { readStart } from "@/lib/billing/start";

export const metadata: Metadata = {
  title: "Welkom — Klerk AI",
  robots: { index: false, follow: false },
  // The address holds the key to the subscription, so it is not passed on to other sites.
  referrer: "no-referrer",
};

/** Where Stripe sends a new customer after leaving their payment details: choose a password and start. */
async function Content({ searchParams }: PageProps<"/[lang]/welkom">) {
  const q = await searchParams;
  await connection();
  const id = Array.isArray(q.start) ? q.start[0] : q.start;
  const started = await readStart(id);
  if (started.state === "abroad") {
    return (
      <AccountFrame title={<>Klerk is er voor <em>Nederland.</em></>} lead="Klerk werkt alleen voor bedrijven in Nederland. Je proefperiode is gestopt en je betaalt niets.">
        <p className="account-switch">
          Klopt dit niet? <Link to="/contact">Neem contact op</Link>
        </p>
      </AccountFrame>
    );
  }
  const who = await viewer();
  if (started.state !== "open") redirect(started.state === "unknown" ? "/prijzen" : who ? "/dashboard" : "/inloggen");
  const next = `/api/stripe/claim?start=${started.id}`;
  if (who) redirect(next);
  return <AccountScreen mode="signup" next={next} google={googleLogin()} microsoft={microsoftLogin()} started={{ email: started.email, name: started.name }} />;
}

export default function WelkomPage(props: PageProps<"/[lang]/welkom">) {
  return (
    <Suspense>
      <Content {...props} />
    </Suspense>
  );
}

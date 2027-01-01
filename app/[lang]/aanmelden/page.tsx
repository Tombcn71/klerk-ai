import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AccountScreen } from "@/components/design/account-screen";
import { googleLogin, microsoftLogin } from "@/lib/auth/server";
import { safeNext } from "@/lib/auth/next";
import { viewer } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Aanmelden — Klerk AI",
  description: "Maak je Klerk AI werkruimte aan en probeer 14 dagen gratis.",
  robots: { index: false, follow: false },
};

async function Content({ params, searchParams }: PageProps<"/[lang]/aanmelden">) {
  const [{ lang }, q] = await Promise.all([params, searchParams]);
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
  const next = safeNext(one(q.redirect_url), lang === "en" ? "/en/dashboard" : "/dashboard");
  if (await viewer()) redirect(next);
  // Only a colleague who was invited signs up here; everyone else starts by choosing a package.
  if (next !== "/uitnodiging") redirect(lang === "en" ? "/en/prijzen" : "/prijzen");
  return <AccountScreen mode="signup" next={next} google={googleLogin()} microsoft={microsoftLogin()} returned={one(q.error)} invited />;
}

export default function AanmeldenPage(props: PageProps<"/[lang]/aanmelden">) {
  return (
    <Suspense>
      <Content {...props} />
    </Suspense>
  );
}

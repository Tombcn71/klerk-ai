import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AccountScreen } from "@/components/design/account-screen";
import { googleLogin, microsoftLogin } from "@/lib/auth/server";
import { safeNext } from "@/lib/auth/next";
import { viewer } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Inloggen — Klerk AI",
  description: "Log in op je Klerk AI werkruimte.",
  robots: { index: false, follow: false },
};

async function Content({ params, searchParams }: PageProps<"/[lang]/inloggen">) {
  const [{ lang }, q] = await Promise.all([params, searchParams]);
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
  const next = safeNext(one(q.redirect_url), lang === "en" ? "/en/dashboard" : "/dashboard");
  if (await viewer()) redirect(next);
  return <AccountScreen mode="login" next={next} google={googleLogin()} microsoft={microsoftLogin()} returned={one(q.error)} invited={next === "/uitnodiging"} />;
}

export default function InloggenPage(props: PageProps<"/[lang]/inloggen">) {
  return (
    <Suspense>
      <Content {...props} />
    </Suspense>
  );
}

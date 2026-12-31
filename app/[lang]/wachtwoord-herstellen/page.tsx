import type { Metadata } from "next";
import { Suspense } from "react";
import { NewPassword } from "@/components/design/account-screen";

export const metadata: Metadata = {
  title: "Nieuw wachtwoord — Klerk AI",
  robots: { index: false, follow: false },
  referrer: "no-referrer", // the address holds the one-time token
};

async function Content({ searchParams }: PageProps<"/[lang]/wachtwoord-herstellen">) {
  const { token } = await searchParams;
  return <NewPassword token={typeof token === "string" ? token : undefined} />;
}

export default function WachtwoordHerstellenPage(props: PageProps<"/[lang]/wachtwoord-herstellen">) {
  return (
    <Suspense>
      <Content {...props} />
    </Suspense>
  );
}

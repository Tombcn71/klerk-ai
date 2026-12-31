import type { Metadata } from "next";
import { ForgotPassword } from "@/components/design/account-screen";

export const metadata: Metadata = {
  title: "Wachtwoord vergeten — Klerk AI",
  robots: { index: false, follow: false },
};

export default function WachtwoordVergetenPage() {
  return <ForgotPassword />;
}

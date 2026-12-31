"use client";

import Link from "next/link";
import { ArrowUpRight, MessageSquare } from "lucide-react";
import { OPEN_CHAT } from "@/components/landing/chat-widget";
import type { Locale } from "@/lib/i18n";
import type { HomeCopy } from "@/lib/i18n/home";
import { localePath } from "@/lib/i18n/path";

/** Try it, or first ask Klerk something in the chat on this page. */
export function HeroActions({ copy, lang }: { copy: HomeCopy["hero"]; lang: Locale }) {
  return (
    <div className="hero-actions">
      <Link className="button button-dark" href={localePath(lang, "/aanmelden")}>
        {copy.tryButton} <ArrowUpRight size={18} />
      </Link>
      <button type="button" className="button button-outline" onClick={() => window.dispatchEvent(new Event(OPEN_CHAT))}>
        <MessageSquare size={18} /> {copy.askButton}
      </button>
    </div>
  );
}

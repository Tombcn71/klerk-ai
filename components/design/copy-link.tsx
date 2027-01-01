"use client";

import { Copy } from "lucide-react";
import { toast } from "./toast";

export function CopyLink({ link, label = "Kopieer link", done = "Link gekopieerd.", small = false }: { link: string; label?: string; done?: string; /** Between other details instead of among the buttons. */ small?: boolean }) {
  async function copy() {
    try {
      await navigator.clipboard.writeText(link);
      toast(done);
    } catch {
      toast("Kopiëren is niet gelukt. Selecteer de link en kopieer hem zelf.", "error");
    }
  }
  return (
    <button type="button" className={small ? "copy-small" : "button button-outline"} onClick={() => void copy()}>
      <Copy size={small ? 14 : 15} /> {label}
    </button>
  );
}

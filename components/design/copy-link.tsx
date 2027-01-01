"use client";

import { Copy } from "lucide-react";
import { toast } from "./toast";

export function CopyLink({ link, label = "Kopieer link" }: { link: string; label?: string }) {
  async function copy() {
    try {
      await navigator.clipboard.writeText(link);
      toast("Link gekopieerd.");
    } catch {
      toast("Kopiëren is niet gelukt. Selecteer de link en kopieer hem zelf.", "error");
    }
  }
  return (
    <button type="button" className="button button-outline" onClick={() => void copy()}>
      <Copy size={15} /> {label}
    </button>
  );
}

"use client";

import { useRef, useState } from "react";
import { Loader2, Sparkles, Trash2, Upload } from "lucide-react";
import { ChatTop, PillFace, pillLook } from "@/components/landing/chat-look";
import type { AssistantView } from "@/lib/assistants";
import { nl } from "@/lib/i18n/nl";
import { smallPhoto } from "@/lib/small-photo";
import { themeVars } from "@/lib/theme";
import { cn } from "@/lib/utils";
import { patchAssistant } from "./patch-assistant";
import { toast } from "./toast";
import { TrainFirst } from "./train-first";
import { useBackToOverview } from "./use-back-to-overview";

/** How Klerk looks on the customer's website: name, top line, colour, picture and corner, with an example that changes along. */
export function LookSetup({ initial }: { initial: AssistantView | null }) {
  return initial ? <Look initial={initial} /> : <TrainFirst />;
}

function Look({ initial }: { initial: AssistantView }) {
  const backToOverview = useBackToOverview();
  const [name, setName] = useState(initial.assistantName);
  const [title, setTitle] = useState(initial.title);
  const [color, setColor] = useState(initial.color);
  const [photo, setPhoto] = useState(initial.photo);
  const [position, setPosition] = useState(initial.position);
  const [saving, setSaving] = useState(false);
  const photoInput = useRef<HTMLInputElement>(null);
  const button = nl.demo.chat.pill.replace("{name}", name.trim() || initial.defaultName);
  const shownColor = color || initial.defaultColor;

  async function pickPhoto(file: File) {
    const small = await smallPhoto(file);
    if (small) setPhoto(small);
    else toast("Deze foto kan ik niet openen. Kies een JPG of PNG.", "error");
  }

  async function save() {
    setSaving(true);
    const a = await patchAssistant({ assistantName: name, title, color, photo, position });
    setSaving(false);
    toast(a ? "Opgeslagen. Zo ziet je assistent er nu uit." : "Opslaan is niet gelukt. Probeer het nog eens.", a ? "ok" : "error");
    if (a) backToOverview();
  }

  return (
    <div className="look">
      <article className="saas-card setup-card">
        <div className="setup-options">
          <div>
            <strong>Naam</strong>
            <div className="setup-form">
              <input type="text" value={name} placeholder={initial.defaultName} maxLength={20} onChange={(e) => setName(e.target.value)} aria-label="Naam van de assistent" />
            </div>
            <small>
              {name.trim() ? "" : "Standaard: "}De knop zegt &ldquo;{button}&rdquo;.
            </small>
          </div>
          <div>
            <strong>Tekst bovenaan de chat</strong>
            <div className="setup-form">
              <input type="text" value={title} placeholder={initial.defaultTitle} maxLength={30} onChange={(e) => setTitle(e.target.value)} aria-label="Tekst bovenaan de chat" />
            </div>
            <small>Standaard: &ldquo;{initial.defaultTitle}&rdquo;</small>
          </div>
          <div>
            <strong>Kleur</strong>
            <div className="setup-photo">
              <input type="color" className="setup-color" value={shownColor} onChange={(e) => setColor(e.target.value)} aria-label="Kleur" />
              {color && (
                <button type="button" className="button button-outline" onClick={() => setColor("")}>
                  Kleur van je website
                </button>
              )}
            </div>
            <small>{color ? "Je eigen kleur." : "Standaard: Klerk neemt automatisch de kleur van je website over."}</small>
          </div>
          <div>
            <strong>Foto</strong>
            <div className="setup-photo">
              <span className="setup-avatar">
                {photo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={photo} alt="Je foto" />
                ) : (
                  <Sparkles size={22} />
                )}
              </span>
              <input
                ref={photoInput}
                type="file"
                accept="image/*"
                hidden
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  e.target.value = "";
                  if (f) void pickPhoto(f);
                }}
              />
              <button type="button" className="button button-outline" onClick={() => photoInput.current?.click()}>
                <Upload size={15} /> {photo ? "Andere foto" : "Foto kiezen"}
              </button>
              {photo && (
                <button type="button" className="button button-outline" onClick={() => setPhoto("")}>
                  <Trash2 size={15} /> Weghalen
                </button>
              )}
            </div>
            <small>{photo ? "Deze foto staat op de knop en boven het gesprek." : "Standaard: de sterretjes."}</small>
          </div>
          <div>
            <strong>Waar staat de knop op een computer?</strong>
            <div className="segmented" role="group" aria-label="Plek van de knop">
              {(["left", "right"] as const).map((side) => (
                <button type="button" key={side} className={position === side ? "active" : ""} onClick={() => setPosition(side)} aria-pressed={position === side}>
                  {side === "left" ? "Links onder" : "Rechts onder"}
                </button>
              ))}
            </div>
            <small>Op een telefoon staat de knop altijd in het midden.</small>
          </div>
          <div className="setup-form">
            <button type="button" className="button button-dark" onClick={() => void save()} disabled={saving}>
              {saving ? <Loader2 size={15} className="spin" /> : "Opslaan"}
            </button>
          </div>
        </div>
      </article>

      <section
        className="look-example"
        aria-label="Voorbeeld"
        ref={(el) => {
          if (el) for (const [k, v] of Object.entries(themeVars(shownColor))) el.style.setProperty(k, v);
        }}
      >
        <strong>Zo ziet het eruit</strong>
        <div className="overflow-hidden rounded-3xl border bg-card shadow-xl">
          <ChatTop photo={photo} title={title.trim() || initial.defaultTitle} line={`${nl.demo.chat.titlePrefix} · ${initial.name}`} />
          <div className="bg-(--demo-soft)/45 px-5 py-5">
            <p className="w-fit max-w-[88%] rounded-2xl rounded-bl-sm bg-white px-4 py-2.5 text-[0.95rem] shadow-sm ring-1 ring-black/5">{initial.greeting}</p>
          </div>
        </div>
        <div className={cn("flex", position === "right" && "justify-end")}>
          <div className={cn(pillLook, "px-6")}>
            <PillFace photo={photo} text={button} />
          </div>
        </div>
      </section>
    </div>
  );
}

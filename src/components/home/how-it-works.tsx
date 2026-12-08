"use client";

import { useRef, useState, type ReactNode } from "react";
import { CheckCircle2, Plus } from "lucide-react";

import { gsap, useGSAP } from "@/lib/gsap";
import type { HomeSectionsCopy } from "@/lib/i18n/dictionaries/home-sections";
import { MOTION_OK, SectionTitle, useReveal } from "@/components/home/section-kit";

type Role = "client" | "freelancer";

function Panel({ children }: Readonly<{ children: ReactNode }>) {
  return <div className="rounded-2xl border border-border bg-card p-5 shadow-xl shadow-foreground/5">{children}</div>;
}

function Contract({ copy, scope, who }: Readonly<{ copy: HomeSectionsCopy; scope: string; who: string }>) {
  const c = copy.solution.contract;
  return (
    <Panel>
      <div className="flex items-center justify-between">
        <span className="font-display text-base font-bold">{c.label}</span>
        <span data-scene-pop className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400">
          <CheckCircle2 className="size-4" />
          {c.signed}
        </span>
      </div>
      <div className="mt-4 flex flex-col gap-2">
        {[[c.rows[0][0], scope], c.rows[1], c.rows[2]].map(([k, v]) => (
          <div key={k} data-scene-item className="flex justify-between rounded-xl bg-muted px-3 py-2.5 text-[13px] text-muted-foreground">
            {k} <b className="font-semibold text-foreground">{v}</b>
          </div>
        ))}
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        {[c.client, `${c.freelancer}: ${who}`].map((w) => (
          <div key={w} data-scene-item className="flex items-center gap-2 rounded-xl border border-border px-3 py-2.5 text-[13px] font-semibold">
            <CheckCircle2 className="size-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <span className="truncate">{w}</span>
          </div>
        ))}
      </div>
    </Panel>
  );
}

/** What the right-hand stage shows for each role and step. Drawn with the product's own parts. */
function Scene({ copy, role, step }: Readonly<{ copy: HomeSectionsCopy; role: Role; step: number }>) {
  const s = copy.how.scene;
  if (role === "client" && step === 0) {
    return (
      <Panel>
        <div className="flex flex-wrap gap-2">
          {s.filterChips.map((chip, i) => (
            <span
              key={chip}
              className={
                "inline-flex h-8 items-center rounded-full border px-3 text-xs font-semibold " +
                (i === 0 ? "border-brand bg-brand-muted text-brand" : "border-border text-foreground/80")
              }
            >
              {chip}
            </span>
          ))}
        </div>
        <div className="mt-4 flex flex-col gap-2.5">
          <div data-scene-item className="flex items-center gap-3 rounded-xl border border-brand/30 p-3 ring-2 ring-brand/10">
            <span className="font-display bg-brand text-brand-foreground grid size-10 place-items-center rounded-full text-sm font-bold">SA</span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 text-sm font-semibold">
                {s.pickName}
                <span className="rounded bg-foreground px-1.5 py-0.5 text-[10px] font-semibold text-background">Pro</span>
              </div>
              <div className="truncate text-xs text-muted-foreground">{s.pickMeta}</div>
            </div>
          </div>
          <div data-scene-item className="flex items-center gap-3 rounded-xl border border-border p-3 opacity-60">
            <span className="font-display grid size-10 place-items-center rounded-full bg-muted text-sm font-bold text-muted-foreground">KE</span>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-semibold">{s.otherName}</div>
              <div className="truncate text-xs text-muted-foreground">{s.otherMeta}</div>
            </div>
          </div>
        </div>
      </Panel>
    );
  }
  if (role === "client" && step === 1) {
    return (
      <Panel>
        <div className="flex items-center gap-2.5">
          <span className="font-display bg-brand text-brand-foreground grid size-9 place-items-center rounded-full text-xs font-bold">SA</span>
          <b className="text-sm">{s.askTitle}</b>
        </div>
        {[
          [s.fieldTitle, s.fieldTitleValue, "h-11"],
          [s.fieldBrief, s.fieldBriefValue, "h-20"],
        ].map(([label, value, h]) => (
          <div key={label} data-scene-item className="mt-3">
            <p className="mb-1.5 text-xs font-semibold text-foreground/80">{label}</p>
            <div className={`rounded-xl border border-input px-3 py-2.5 text-sm text-foreground ${h}`}>{value}</div>
          </div>
        ))}
        <div data-scene-pop className="bg-brand text-brand-foreground mt-4 flex h-11 items-center justify-center rounded-full text-sm font-semibold">
          {s.askCta}
        </div>
      </Panel>
    );
  }
  if (role === "freelancer" && step === 0) {
    return (
      <Panel>
        <div className="flex items-center gap-3">
          <span className="font-display bg-brand-muted text-brand grid size-14 place-items-center rounded-full text-lg font-bold">EK</span>
          <div>
            <b className="font-display text-lg">{s.profileName}</b>
            <p className="text-sm text-muted-foreground">{s.profileHeadline}</p>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-2">
          <div data-scene-item className="font-display bg-brand text-brand-foreground flex aspect-square items-end rounded-xl p-2.5 text-xs leading-tight font-bold">{s.profileRefs[0]}</div>
          <div data-scene-item className="font-display flex aspect-square items-end rounded-xl bg-foreground p-2.5 text-xs leading-tight font-bold text-background">{s.profileRefs[1]}</div>
          <div data-scene-pop className="flex aspect-square flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-border text-[11px] font-semibold text-muted-foreground">
            <Plus className="size-4" aria-hidden />
            {s.addReference}
          </div>
        </div>
        <div className="mt-4 flex items-center justify-between text-sm">
          <span className="text-muted-foreground">{s.published}</span>
          <span className="bg-brand relative h-6 w-11 rounded-full">
            <span className="absolute top-1 right-1 size-4 rounded-full bg-white" />
          </span>
        </div>
      </Panel>
    );
  }
  if (role === "freelancer" && step === 1) {
    return (
      <Panel>
        <b className="font-display text-base">{s.inboxTitle}</b>
        <div data-scene-item className="border-brand/25 bg-brand-muted mt-3 rounded-xl border p-4">
          <p className="text-brand text-xs font-bold">{s.inboxNew}</p>
          <p className="mt-1 text-sm font-semibold">{s.inboxJob}</p>
          <p className="mt-1 text-xs text-muted-foreground">{s.inboxFrom}</p>
        </div>
        <div data-scene-pop className="mt-4 flex h-11 items-center justify-center rounded-full bg-foreground text-sm font-semibold text-background">
          {s.inboxCta}
        </div>
      </Panel>
    );
  }
  return role === "client" ? (
    <Contract copy={copy} scope={s.contractScope} who={s.pickName} />
  ) : (
    <Contract copy={copy} scope={s.contractScopeF} who={s.profileName} />
  );
}

/**
 * Two roles, three steps each. Picking a step swaps the stage on the right;
 * the swap animates so the change reads as the next moment of the same flow.
 */
export function HowItWorks({ copy }: Readonly<{ copy: HomeSectionsCopy }>) {
  const t = copy.how;
  const root = useRef<HTMLElement>(null);
  const [role, setRole] = useState<Role>("client");
  const [step, setStep] = useState(0);
  useReveal(root);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap
          .timeline()
          .from("[data-scene]", { y: 18, scale: 0.98, autoAlpha: 0, duration: 0.55, ease: "expo.out" })
          .from("[data-scene-item]", { x: -16, autoAlpha: 0, duration: 0.45, ease: "expo.out", stagger: 0.08 }, "-=0.3")
          .from("[data-scene-pop]", { scale: 0.7, autoAlpha: 0, duration: 0.45, ease: "back.out(2.2)" }, "-=0.15");
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [role, step], revertOnUpdate: true },
  );

  const steps = role === "client" ? t.client : t.freelancer;

  return (
    <section ref={root} id="nasil" aria-labelledby="nasil-baslik" className="scroll-mt-24 px-6 pb-24 md:pb-28">
      <div className="mx-auto max-w-6xl">
        <SectionTitle id="nasil-baslik" title={t.title} accent={t.titleAccent} />

        <div data-reveal className="mt-8 flex justify-center">
          <div role="tablist" aria-label={t.title} className="inline-flex rounded-full border border-border bg-card p-1">
            {(["client", "freelancer"] as const).map((r) => (
              <button
                key={r}
                type="button"
                role="tab"
                aria-selected={role === r}
                onClick={() => {
                  setRole(r);
                  setStep(0);
                }}
                className={
                  "h-10 rounded-full px-5 text-sm font-semibold transition-colors " +
                  (role === r ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground")
                }
              >
                {t.roles[r]}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          <ol data-reveal className="flex flex-col gap-3">
            {steps.map((s, i) => {
              const on = i === step;
              return (
                <li key={s.title}>
                  <button
                    type="button"
                    aria-expanded={on}
                    onClick={() => setStep(i)}
                    className={
                      "w-full rounded-2xl border bg-card p-5 text-left transition-all duration-300 md:p-6 " +
                      (on ? "border-brand/30 shadow-lg shadow-brand/10" : "border-border hover:border-foreground/20")
                    }
                  >
                    <span className="font-display flex items-center gap-3 text-lg font-bold">
                      <span
                        className={
                          "grid size-8 shrink-0 place-items-center rounded-full text-sm transition-colors " +
                          (on ? "bg-brand text-brand-foreground" : "bg-muted text-muted-foreground")
                        }
                      >
                        {i + 1}
                      </span>
                      {s.title}
                    </span>
                    <span
                      className={
                        "grid transition-[grid-template-rows,opacity] duration-500 " +
                        (on ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")
                      }
                    >
                      <span className="overflow-hidden">
                        <span className="block pt-3 pl-11 text-sm leading-relaxed text-muted-foreground">{s.body}</span>
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>

          <div
            data-reveal
            className="relative grid min-h-[26rem] place-items-center overflow-hidden rounded-[1.75rem] border border-border bg-gradient-to-br from-brand-muted to-card p-6 md:p-10"
          >
            <div data-scene key={`${role}-${step}`} className="w-full max-w-md">
              <Scene copy={copy} role={role} step={step} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

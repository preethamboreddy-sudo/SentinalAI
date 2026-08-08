"use client";

import Link from "next/link";
import { ArrowRight, FileText, FolderGit, ShieldAlert, ShieldCheck, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MissionControlPreview } from "@/components/landing/mission-control-preview";
import { motion, useReducedMotion } from "framer-motion";

const CAPABILITIES = [
  {
    title: "Policy understanding",
    description:
      "SentinelAI reads governance documents and extracts structured controls with confidence indicators.",
  },
  {
    title: "Continuous verification",
    description:
      "Monitoring rules connect policy requirements to real-world systems and operational evidence.",
  },
  {
    title: "GitHub monitoring",
    description:
      "Repository settings, branch protection, and security posture are verified against your policies.",
  },
  {
    title: "Evidence-backed intelligence",
    description:
      "Findings, recommendations, and Trust Score changes are grounded in verifiable evidence.",
  },
];

const FLOW_STEPS = [
  "Written policies",
  "AI understanding",
  "Structured controls",
  "Monitoring rules",
  "Real-world verification",
  "Evidence & risk intelligence",
];

export function LandingPage() {
  const reduceMotion = useReducedMotion();
  const heroEntrance = (delay: number) => ({ initial: reduceMotion ? false : { opacity: 0, y: 10, scale: 0.985 }, animate: { opacity: 1, y: 0, scale: 1 }, transition: { duration: 0.36, delay: reduceMotion ? 0 : delay, ease: "easeOut" as const } });
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 md:px-6">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex size-9 items-center justify-center rounded-lg bg-sentinel-emerald/10">
              <ShieldAlert className="size-4 text-sentinel-emerald" />
            </div>
            <span className="text-sm font-semibold tracking-tight">SentinelAI</span>
          </Link>
          <nav className="hidden items-center gap-8 text-sm text-muted-foreground md:flex">
            <a href="#how-it-works" className="transition-colors hover:text-foreground">
              How it works
            </a>
            <a href="#capabilities" className="transition-colors hover:text-foreground">
              Capabilities
            </a>
            <a href="#preview" className="transition-colors hover:text-foreground">
              Preview
            </a>
          </nav>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" disabled title="Demo video coming soon">
              Watch Demo
            </Button>
            <Button render={<Link href="/mission-control" />} size="sm">
              Launch Mission Control
              <ArrowRight className="size-4" />
            </Button>
          </div>
        </div>
      </header>

      <main>
        <section className="mx-auto max-w-6xl px-4 py-16 md:px-6 md:py-24">
  <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_440px] lg:gap-16">
    <div className="max-w-2xl">
      <p className="text-xs font-medium uppercase tracking-[0.16em] text-sentinel-emerald">
        Continuous Trust Platform for GRC
      </p>
      <h1 className="mt-5 text-4xl font-semibold tracking-tight text-balance md:text-5xl lg:text-[3.35rem] lg:leading-[1.08]">
        Turn compliance policies into continuous trust.
      </h1>
      <p className="mt-6 max-w-xl text-base leading-8 text-muted-foreground md:text-lg">
        SentinelAI converts governance documents into structured, traceable controls — then connects them to real-world verification, evidence, risk, and trust.
      </p>
      <div className="mt-9 flex flex-col gap-3 sm:flex-row">
        <Button render={<Link href="/mission-control" />} size="lg">
          Launch Mission Control <ArrowRight className="size-4" />
        </Button>
        <Button render={<a href="#how-it-works" />} variant="outline" size="lg">
          See how it works
        </Button>
      </div>
      <p className="mt-6 text-xs leading-6 text-muted-foreground">
        Policy ingestion and AI analysis are available now. Operational verification, evidence, risk, and trust are the next stage.
      </p>
    </div>
    <div className="relative">
      <div className="absolute inset-x-10 top-12 h-48 rounded-full bg-sentinel-emerald/5 blur-3xl" />
      <div className="relative space-y-3">
        <motion.div {...heroEntrance(0.2)} whileHover={reduceMotion ? undefined : { y: -1, scale: 1.01 }} className="sentinel-panel border-sentinel-emerald/30 bg-card/90 p-5">
          <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-sentinel-emerald"><FileText className="size-3.5" /> Policy</div>
          <p className="mt-4 text-base font-medium">KratosID-Data-Policy</p>
          <p className="mt-1 text-sm text-muted-foreground">Governance requirements</p>
        </motion.div>
        <motion.div {...heroEntrance(0.5)} aria-hidden="true" className="relative mx-auto flex h-6 w-px overflow-hidden bg-border"><span className="absolute left-1/2 top-0 -translate-x-1/2 text-muted-foreground">↓</span>{!reduceMotion ? <motion.span className="absolute left-1/2 top-0 size-2 -translate-x-1/2 rounded-full bg-sentinel-emerald shadow-[0_0_10px_rgba(52,211,153,0.7)]" animate={{ y: [0, 22], opacity: [0, 1, 1, 0] }} transition={{ duration: 0.9, delay: 1.55, repeat: Infinity, repeatDelay: 10, ease: "easeInOut" }} /> : null}</motion.div>
        <motion.div {...heroEntrance(0.7)} whileHover={reduceMotion ? undefined : { y: -1, scale: 1.01 }} className="sentinel-panel border-sentinel-emerald/30 bg-card/90 p-5">
          <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-sentinel-emerald"><Sparkles className="size-3.5" /> AI Policy Analysis</div>
          <p className="mt-4 text-base font-medium">5 controls extracted</p>
          <div className="mt-3 flex flex-wrap gap-2 text-xs"><span className="rounded-full bg-sentinel-emerald/10 px-2 py-1 text-sentinel-emerald">Source grounded</span><span className="rounded-full bg-muted px-2 py-1 text-muted-foreground">Human review required</span></div>
        </motion.div>
        <motion.div {...heroEntrance(1)} aria-hidden="true" className="relative mx-auto flex h-6 w-px overflow-hidden bg-border"><span className="absolute left-1/2 top-0 -translate-x-1/2 text-muted-foreground">↓</span>{!reduceMotion ? <motion.span className="absolute left-1/2 top-0 size-2 -translate-x-1/2 rounded-full bg-sentinel-emerald shadow-[0_0_10px_rgba(52,211,153,0.7)]" animate={{ y: [0, 22], opacity: [0, 1, 1, 0] }} transition={{ duration: 0.9, delay: 2.2, repeat: Infinity, repeatDelay: 10, ease: "easeInOut" }} /> : null}</motion.div>
        <motion.div {...heroEntrance(1.2)} whileHover={reduceMotion ? undefined : { y: -1, scale: 1.01 }} className="sentinel-panel border-dashed bg-muted/20 p-5">
          <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-muted-foreground"><ShieldCheck className="size-3.5" /> Continuous Verification</div>
          <p className="mt-4 text-sm font-medium">Systems · Vendors · People</p>
          <p className="mt-1 text-sm text-muted-foreground">Evidence → Risk → Trust <span className="ml-1 text-xs">Next stage</span></p>
        </motion.div>
      </div>
    </div>
  </div>
</section>

        <section id="how-it-works" className="border-y border-border/60 bg-sentinel-surface/40 py-20">
          <div className="mx-auto max-w-6xl px-4 md:px-6">
            <div className="max-w-2xl">
              <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">
                How SentinelAI Works
              </h2>
              <p className="mt-3 text-muted-foreground">
                A continuous loop from governance documents to operational trust — not a static
                checklist.
              </p>
            </div>
            <div className="mt-10 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {FLOW_STEPS.map((step, index) => (
                <div
                  key={step}
                  className="sentinel-panel flex items-start gap-4 p-5 transition-colors hover:bg-card"
                >
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-sentinel-emerald/10 text-sm font-semibold text-sentinel-emerald">
                    {index + 1}
                  </span>
                  <p className="pt-1 text-sm font-medium">{step}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="capabilities" className="py-20">
          <div className="mx-auto max-w-6xl px-4 md:px-6">
            <div className="max-w-2xl">
              <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">
                Core Capabilities
              </h2>
              <p className="mt-3 text-muted-foreground">
                Built for teams who need evidence-first compliance intelligence, not another admin
                dashboard.
              </p>
            </div>
            <div className="mt-10 grid gap-4 md:grid-cols-2">
              {CAPABILITIES.map((capability) => (
                <article key={capability.title} className="sentinel-panel p-6">
                  <h3 className="text-lg font-medium">{capability.title}</h3>
                  <p className="mt-3 text-sm leading-7 text-muted-foreground">
                    {capability.description}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="preview" className="border-t border-border/60 bg-sentinel-surface/40 py-20">
          <div className="mx-auto max-w-6xl px-4 md:px-6">
            <div className="mb-10 max-w-2xl">
              <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">
                Live Mission Control Preview
              </h2>
              <p className="mt-3 text-muted-foreground">
                A workspace designed for trust — with intentional empty states until your policies
                and integrations are connected.
              </p>
            </div>
            <MissionControlPreview />
          </div>
        </section>

        <section className="py-20">
          <div className="mx-auto max-w-6xl px-4 md:px-6">
            <div className="sentinel-panel flex flex-col items-start justify-between gap-6 p-8 md:flex-row md:items-center">
              <div className="max-w-2xl">
                <h2 className="text-2xl font-semibold tracking-tight">
                  Ready to teach SentinelAI your governance?
                </h2>
                <p className="mt-3 text-muted-foreground">
                  Start in Mission Control, connect your systems, and build a continuous trust
                  posture your auditors can follow.
                </p>
              </div>
              <Button render={<Link href="/mission-control" />} size="lg">
                Launch Mission Control
                <ArrowRight className="size-4" />
              </Button>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border/60 py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 text-sm text-muted-foreground md:flex-row md:items-center md:px-6">
          <div className="flex items-center gap-2">
            <ShieldAlert className="size-4 text-sentinel-emerald" />
            <span>SentinelAI — Transform Policies into Continuous Trust</span>
          </div>
          <div className="flex items-center gap-2">
            <FolderGit className="size-4" />
            <span>GitHub verification ready for Phase 2</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

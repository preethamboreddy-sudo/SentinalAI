"use client";

import { Check, FileText, Radar, ShieldCheck, Waypoints } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";

export function TrustPipeline({ controlCount }: { controlCount: number | null }) {
  const reduceMotion = useReducedMotion();
  const controlsLabel = controlCount === null ? "Not available" : `${controlCount} extracted`;
  const stages = [
    { label: "Policy", detail: "Completed", icon: FileText, complete: true },
    { label: "Controls", detail: controlsLabel, icon: Check, complete: controlCount !== null },
    { label: "Verification", detail: "Awaiting integration", icon: Radar, current: true },
    { label: "Evidence", detail: "Awaiting verification", icon: Waypoints },
    { label: "Trust", detail: "Not calculated", icon: ShieldCheck },
  ];

  return (
    <section className="sentinel-panel overflow-hidden p-5 md:p-6">
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-sentinel-emerald">Trust Lifecycle</p>
          <h3 className="mt-1 text-base font-medium">From policy to continuous trust</h3>
        </div>
        <span className="rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground">Evidence-first</span>
      </div>
      <div className="flex flex-col gap-3 md:flex-row md:items-stretch md:gap-0">
        {stages.map((stage, index) => {
          const Icon = stage.icon;
          return (
            <div key={stage.label} className="flex flex-1 items-center md:contents">
              <motion.div
                initial={reduceMotion ? false : { opacity: 0, y: 10 }}
                animate={reduceMotion ? undefined : { opacity: 1, y: 0 }}
                transition={{ duration: 0.32, delay: index * 0.22 }}
                whileHover={reduceMotion ? undefined : { y: -1, scale: 1.01 }}
                className={`min-w-0 flex-1 rounded-lg border p-4 transition-colors ${stage.complete ? "border-sentinel-emerald/30 bg-sentinel-emerald/5" : stage.current ? "border-sentinel-emerald/25 bg-sentinel-emerald/[0.03]" : "border-border bg-muted/20"}`}
              >
                <div className="flex items-center gap-2">
                  <motion.span
                    initial={reduceMotion ? false : { opacity: 0, scale: 0.82 }}
                    animate={stage.current && !reduceMotion ? { opacity: [0.8, 1, 0.8], scale: [1, 1.06, 1] } : { opacity: 1, scale: 1 }}
                    transition={stage.current ? { duration: 2.8, delay: 1.35, repeat: 2, ease: "easeInOut" } : { duration: 0.25, delay: index * 0.22 + 0.16 }}
                    className={`flex size-7 items-center justify-center rounded-full ${stage.complete || stage.current ? "bg-sentinel-emerald/15 text-sentinel-emerald" : "bg-muted text-muted-foreground"}`}
                  >
                    <Icon className="size-3.5" />
                  </motion.span>
                  <p className="text-xs font-medium uppercase tracking-wider">{stage.label}</p>
                </div>
                <p className={`mt-3 text-sm font-medium ${stage.complete || stage.current ? "text-sentinel-emerald" : "text-muted-foreground"}`}>{stage.detail}</p>
              </motion.div>
              {index < stages.length - 1 ? (
                <div aria-hidden="true" className="relative ml-3 h-5 overflow-hidden border-l border-border md:mx-2 md:my-auto md:h-px md:flex-1 md:border-l-0 md:border-t">
                  {!reduceMotion && index < 2 ? <>
                    <motion.span className="absolute -left-1 top-0 size-2.5 rounded-full bg-sentinel-emerald shadow-[0_0_10px_rgba(52,211,153,0.65)] md:hidden" animate={{ y: [0, 16], opacity: [0, 1, 1, 0] }} transition={{ duration: 0.8, delay: 0.7 + index * 0.52, repeat: Infinity, repeatDelay: 9, ease: "easeInOut" }} />
                    <motion.span className="absolute -top-1 left-0 hidden size-2.5 rounded-full bg-sentinel-emerald shadow-[0_0_10px_rgba(52,211,153,0.65)] md:block" animate={{ x: [0, 28], opacity: [0, 1, 1, 0] }} transition={{ duration: 1.15, delay: 0.7 + index * 0.52, repeat: Infinity, repeatDelay: 9, ease: "easeInOut" }} />
                  </> : null}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
      <p className="mt-4 text-xs text-muted-foreground">Lifecycle flow is conceptual until operational verification is configured.</p>
    </section>
  );
}
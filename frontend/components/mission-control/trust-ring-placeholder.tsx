"use client";

import { motion, useReducedMotion } from "framer-motion";

export function TrustRingPlaceholder() {
  const reduceMotion = useReducedMotion();

  return (
    <section className="sentinel-panel flex flex-col items-center p-8 text-center">
      <div className="relative flex size-48 items-center justify-center md:size-52">
        <div className="absolute inset-0 rounded-full border border-dashed border-border" />
        {!reduceMotion ? (
          <motion.div
            aria-hidden="true"
            className="absolute inset-0 rounded-full border border-transparent border-t-sentinel-emerald/75 border-r-sentinel-emerald/30"
            animate={{ rotate: 360, opacity: [0.55, 0.9, 0.55] }}
            transition={{ rotate: { duration: 12, repeat: Infinity, ease: "linear" }, opacity: { duration: 3.6, repeat: Infinity, ease: "easeInOut" } }}
          >
            <span className="absolute left-1/2 top-[-3px] size-1.5 -translate-x-1/2 rounded-full bg-sentinel-emerald shadow-[0_0_10px_rgba(52,211,153,0.8)]" />
          </motion.div>
        ) : null}
        <motion.div
          aria-hidden="true"
          className="absolute inset-3 rounded-full border border-border/60"
          animate={reduceMotion ? undefined : { boxShadow: ["0 0 0 rgba(52,211,153,0)", "0 0 22px rgba(52,211,153,0.08)", "0 0 0 rgba(52,211,153,0)"] }}
          transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
        />
        <div className="relative space-y-1 px-4">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Trust Score</p>
          <p className="text-sm font-medium text-muted-foreground">Not calculated yet</p>
          <p className="text-xs text-muted-foreground">Requires verified evidence</p>
        </div>
      </div>
      <div className="mt-6 w-full space-y-2 border-t border-border pt-6">
        <p className="text-sm font-medium text-foreground">Awaiting verification</p>
        <p className="text-xs leading-6 text-muted-foreground">Trust Score becomes available after real controls are verified against operational evidence.</p>
      </div>
    </section>
  );
}
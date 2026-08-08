"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";
import { Activity, Sparkles } from "lucide-react";
import { EmptyState } from "@/components/layout/empty-state";
import { TrustRingPlaceholder } from "@/components/mission-control/trust-ring-placeholder";
import { CompliancePulse } from "@/components/mission-control/compliance-pulse";
import { TrustPipeline } from "@/components/mission-control/trust-pipeline";
import { policiesApi } from "@/lib/api/policies";
import { analysisApi } from "@/lib/api/analysis";

export function MissionControlView() {
  const [controlCount, setControlCount] = useState<number | null>(null);
  const reduceMotion = useReducedMotion();
  useEffect(() => {
    void policiesApi.list().then(async (policies) => {
      const ready = policies.find((policy) => policy.status === "READY");
      if (!ready) return;
      const analysis = await analysisApi.get(ready.id);
      setControlCount(analysis.controls.length);
    }).catch(() => setControlCount(null));
  }, []);

  const countLabel = controlCount === null ? "Policy controls are awaiting operational verification." : `${controlCount} controls are awaiting operational verification.`;
  const entrance = (delay: number) => ({ initial: reduceMotion ? false : { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.34, delay: reduceMotion ? 0 : delay, ease: "easeOut" as const } });

  return <div className="space-y-6">
    <motion.section {...entrance(0)} className="sentinel-panel p-6 md:p-8"><div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between"><div className="max-w-xl space-y-3"><p className="text-xs font-medium uppercase tracking-wider text-sentinel-emerald">Mission Brief</p><h2 className="text-xl font-semibold tracking-tight md:text-2xl">Your trust workspace is ready</h2><p className="text-sm leading-7 text-muted-foreground">SentinelAI has learned your governance requirements. {countLabel}</p><div className="inline-flex items-center gap-2 rounded-lg border border-sentinel-emerald/20 bg-sentinel-emerald/5 px-3 py-2 text-xs"><span className="size-2 rounded-full bg-sentinel-emerald"/><span className="font-medium text-sentinel-emerald">Policy intelligence</span><span className="text-muted-foreground">{controlCount === null ? "Control count unavailable" : `${controlCount} controls extracted`}</span></div></div><CompliancePulse controlCount={controlCount}/></div></motion.section>
    <motion.div {...entrance(0.2)}><TrustPipeline controlCount={controlCount}/></motion.div>
    <div className="grid gap-6 xl:grid-cols-[320px_1fr]">
      <motion.div {...entrance(0.4)}><TrustRingPlaceholder/></motion.div>
      <motion.div {...entrance(0.6)} className="space-y-6"><section className="sentinel-panel p-6"><div className="mb-4 flex items-center gap-2"><Sparkles className="size-4 text-sentinel-emerald"/><h3 className="text-base font-medium">AI Brief</h3></div><EmptyState title="No briefing generated yet" description="Policy analysis is available; verification-backed intelligence will appear after operational evidence exists." icon={<Sparkles className="size-4"/>} className="border-none bg-muted/30 py-8"/></section><section className="sentinel-panel p-6"><div className="mb-4 flex items-center gap-2"><Activity className="size-4 text-sentinel-emerald"/><h3 className="text-base font-medium">Verification Status</h3></div><EmptyState title={controlCount === null ? "Verification not configured" : "Controls awaiting verification"} description={controlCount === null ? "No operational integration is configured yet." : `${controlCount} controls are awaiting verification. No operational integration is configured yet.`} icon={<Activity className="size-4"/>} className="border-none bg-muted/30 py-8"/></section></motion.div>
    </div>
  </div>;
}
"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { AlertCircle, ArrowRight, Check, FileText, LoaderCircle, Upload } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { policiesApi, type Policy } from "@/lib/api/policies";
import { analysisApi, type PolicyAnalysis } from "@/lib/api/analysis";

const verificationLabel = (control: { verification_method: string; verification_source: string }) => control.verification_method === "UNKNOWN" || control.verification_source === "UNKNOWN" ? "Verification not configured" : `${control.verification_method} via ${control.verification_source}`;
const confidenceLabel = (confidence: number) => confidence > 0 ? `${Math.round(confidence * 100)}% confidence` : "Confidence not provided";

export default function PoliciesPage() {
  const [items, setItems] = useState<Policy[]>([]);
  const [analysis, setAnalysis] = useState<PolicyAnalysis | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [busy, setBusy] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<Policy | null>(null);
  const [text, setText] = useState("");
  const [openSources, setOpenSources] = useState<Set<string>>(new Set());
  const input = useRef<HTMLInputElement>(null);
  const reduceMotion = useReducedMotion();

  const load = () => policiesApi.list().then(setItems).catch(() => setError("We couldn't load the Policy Library.")).finally(() => setBusy(false));
  useEffect(() => { void load(); }, []);

  async function submit(file?: File) {
    if (!file) return;
    setError("");
    if (!["application/pdf", "text/plain", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"].includes(file.type) && !(/\.(pdf|docx|txt)$/i.test(file.name))) {
      setError("Unsupported file. Upload a PDF, DOCX, or TXT file.");
      return;
    }
    setUploading(true);
    try {
      const policy = await policiesApi.upload(file);
      setItems((current) => [policy, ...current]);
      setSelected(policy);
      setText(await policiesApi.content(policy.id).then((result) => result.extracted_text));
    } catch (exception) {
      setError(exception instanceof Error ? exception.message : "SentinelAI couldn't process this document.");
    } finally { setUploading(false); }
  }

  async function open(policy: Policy) {
    setSelected(policy); setText(""); setAnalysis(null); setError(""); setOpenSources(new Set());
    if (policy.status === "READY") try {
      setText((await policiesApi.content(policy.id)).extracted_text);
      setAnalysis(await analysisApi.get(policy.id));
      setError("");
    } catch { /* An analysis may not exist yet. */ }
  }

  async function runAnalysis() {
    if (!selected) return;
    setAnalyzing(true); setError("");
    try {
      await analysisApi.analyze(selected.id);
      setAnalysis(await analysisApi.get(selected.id));
      setOpenSources(new Set()); setError("");
    } catch (exception) {
      setError(exception instanceof Error ? exception.message : "SentinelAI could not analyze this policy.");
    } finally { setAnalyzing(false); }
  }

  function toggleSource(id: string, open: boolean) {
    setOpenSources((current) => { const next = new Set(current); if (open) next.add(id); else next.delete(id); return next; });
  }

  return <AppShell title="Policy Intelligence" description="Teach SentinelAI your governance"><div className="space-y-6">
    <section className="sentinel-panel p-6 md:p-8"><p className="text-xs font-medium uppercase tracking-wider text-sentinel-emerald">Governance source</p><h2 className="mt-2 text-2xl font-semibold">Teach SentinelAI</h2><p className="mt-2 max-w-2xl text-sm leading-7 text-muted-foreground">Drop governance documents here. SentinelAI will understand your policies, extract controls, and prepare them for continuous verification.</p><div onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); void submit(event.dataTransfer.files[0]); }} className="mt-6 flex min-h-52 flex-col items-center justify-center rounded-lg border border-dashed border-sentinel-emerald/60 bg-muted/30 p-6 text-center"><Upload className="mb-3 size-6 text-sentinel-emerald"/><p className="font-medium">Drop a policy here</p><p className="mt-1 text-sm text-muted-foreground">PDF, DOCX, or TXT · up to 10 MB</p><input ref={input} className="hidden" type="file" accept=".pdf,.docx,.txt" onChange={(event) => void submit(event.target.files?.[0])}/><Button className="mt-4" onClick={() => input.current?.click()} disabled={uploading}>{uploading ? <><LoaderCircle className="animate-spin"/>Reading your governance document...</> : "Choose policy"}</Button></div>{uploading && <div className="mt-4 flex flex-wrap gap-4 text-sm text-muted-foreground"><span>Uploading <Check className="inline size-4 text-sentinel-emerald"/></span><span>Reading document</span><span>Extracting text</span><span>Policy ready</span></div>}{error && <p className="mt-4 flex gap-2 text-sm text-destructive"><AlertCircle className="size-4"/>{error}</p>}</section>
    <section className="sentinel-panel p-6"><h3 className="text-base font-medium">Policy Library</h3>{busy ? <p className="mt-5 text-sm text-muted-foreground">Reading your governance document...</p> : items.length === 0 ? <div className="py-10 text-center"><p className="font-medium">SentinelAI does not know your organization yet.</p><p className="mt-2 text-sm text-muted-foreground">Teach it your first governance document.</p></div> : <div className="mt-4 divide-y divide-border">{items.map((policy) => <button key={policy.id} onClick={() => void open(policy)} className="flex w-full items-center gap-3 py-4 text-left transition-colors hover:bg-muted/30"><FileText className="size-5 text-sentinel-emerald"/><div className="min-w-0 flex-1"><p className="font-medium">{policy.title}</p><p className="text-sm text-muted-foreground">{policy.file_type.toUpperCase()} · {policy.status === "READY" ? "Ready for AI understanding" : policy.status}</p></div><span className="text-sm text-sentinel-emerald">Open <ArrowRight className="inline size-3"/></span></button>)}</div>}</section>
    {selected && <section className="sentinel-panel p-6"><div className="mb-5 flex flex-col gap-4 border-b border-border pb-5 sm:flex-row sm:items-start sm:justify-between"><div><p className="text-xs font-medium uppercase tracking-wider text-sentinel-emerald">AI Policy Analysis</p>{analysis ? <motion.p initial={reduceMotion ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.28 }} className="mt-1 text-sm leading-6 text-muted-foreground">Analysis completed · {analysis.controls.length} controls extracted<br/><span>Risks: {analysis.risks.length === 0 ? "none extracted" : `${analysis.risks.length} identified`} · Evidence requirements: {analysis.evidence_requirements.length === 0 ? "none extracted" : `${analysis.evidence_requirements.length} identified`}</span></motion.p> : <p className="mt-1 text-sm leading-6 text-muted-foreground">Evidence-grounded analysis of this policy text.</p>}</div><Button onClick={() => void runAnalysis()} disabled={selected.status !== "READY" || analyzing}>{analyzing ? "Analyzing policy..." : "Analyze Policy"}</Button></div>
      {analysis ? <div className="mb-6 space-y-3"><motion.div initial={reduceMotion ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.28, delay: reduceMotion ? 0 : 0.1 }} className="flex flex-wrap gap-2 text-xs"><span className="rounded-full bg-sentinel-emerald/10 px-2.5 py-1 font-medium text-sentinel-emerald">Completed</span><span className="rounded-full bg-muted px-2.5 py-1 text-muted-foreground">Source grounded</span><span className="rounded-full bg-muted px-2.5 py-1 text-muted-foreground">Human review required</span></motion.div><motion.p initial={reduceMotion ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.28, delay: reduceMotion ? 0 : 0.16 }} className="text-xs text-muted-foreground">Source document: {selected.original_filename} · Controls extracted from persisted policy text.</motion.p>{analysis.controls.map((control, index) => <motion.div key={control.id} initial={reduceMotion ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: reduceMotion ? 0 : 0.24 + index * 0.1 }} whileHover={reduceMotion ? undefined : { y: -1 }} className="rounded-lg border border-border bg-muted/20 p-4 transition-colors hover:border-sentinel-emerald/30"><p className="text-sm font-medium">{control.control_id} · {control.title}</p><p className="mt-1 text-sm text-muted-foreground">{control.description}</p><p className="mt-2 text-xs text-muted-foreground">{verificationLabel(control)} · {confidenceLabel(control.confidence)}</p><details className="mt-3 text-sm" onToggle={(event) => toggleSource(control.id, event.currentTarget.open)}><summary className="cursor-pointer text-sentinel-emerald">View source</summary><AnimatePresence initial={false}>{openSources.has(control.id) ? <motion.p initial={reduceMotion ? false : { height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }} className="mt-2 overflow-hidden whitespace-pre-wrap text-muted-foreground">{control.source_reference.source_text}</motion.p> : null}</AnimatePresence></details></motion.div>)}</div> : null}
      <div className="grid gap-6 lg:grid-cols-2"><div><p className="text-xs uppercase text-muted-foreground">Original document</p><h3 className="mt-2 text-lg font-medium">{selected.title}</h3><p className="mt-1 text-sm text-muted-foreground">{selected.original_filename} · {selected.file_type.toUpperCase()} · {new Date(selected.created_at).toLocaleString()}</p><pre className="mt-4 max-h-72 overflow-auto whitespace-pre-wrap rounded-md bg-muted/40 p-4 text-xs leading-6">{text || selected.processing_error || "Extracted text is not available."}</pre></div><div className="rounded-lg border border-dashed border-border p-5"><p className="text-xs uppercase text-muted-foreground">AI understanding</p><p className="mt-4 text-sm text-muted-foreground">AI understanding will appear here after analysis.</p><p className="mt-5 text-sm font-medium text-sentinel-emerald">Policy ready for AI understanding.</p></div></div>
    </section>}
  </div></AppShell>;
}
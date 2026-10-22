"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { githubApi, type GitHubRepository, type GitHubStatus } from "@/lib/api/github";

export function GitHubConnection() {
  const [status, setStatus] = useState<GitHubStatus>();
  const [repositories, setRepositories] = useState<GitHubRepository[]>([]);
  const [error, setError] = useState<string>();
  const refresh = async () => { try { const next = await githubApi.status(); setStatus(next); if (next.state === "CONNECTED") setRepositories(await githubApi.repositories()); } catch (err) { setError(err instanceof Error ? err.message : "Unable to load GitHub status."); } };
  useEffect(() => { void refresh(); }, []);
  if (!status) return <p className="text-sm text-muted-foreground">Checking GitHub connection?</p>;
  const configured = status.configured;
  return <section className="rounded-xl border border-border bg-card p-6 shadow-sm"><div className="flex flex-wrap items-start justify-between gap-4"><div><h2 className="text-lg font-semibold">GitHub</h2><p className="mt-1 text-sm text-muted-foreground">{status.message ?? (status.state === "CONNECTED" ? `Connected to ${status.account_login}` : "Disconnected")}</p></div>{status.state === "CONNECTED" ? <Button variant="outline" onClick={async () => { await githubApi.disconnect(); setRepositories([]); await refresh(); }}>Disconnect</Button> : <Button disabled={!configured} onClick={githubApi.connect}>Connect GitHub</Button>}</div>{error && <p className="mt-4 text-sm text-destructive">{error}</p>}{status.state === "CONNECTED" && <div className="mt-5"><p className="text-sm font-medium">Repositories available: {repositories.length || status.repository_count}</p>{repositories.length > 0 && <ul className="mt-3 space-y-2 text-sm">{repositories.map((repository) => <li key={repository.id}><a className="text-primary hover:underline" href={repository.html_url} target="_blank" rel="noreferrer">{repository.full_name}</a>{repository.private ? " ? Private" : " ? Public"}</li>)}</ul>}</div>}</section>;
}

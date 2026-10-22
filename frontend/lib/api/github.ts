export type GitHubStatus = {
  configured: boolean;
  state: "NOT_CONFIGURED" | "DISCONNECTED" | "CONNECTED" | "ERROR";
  connection_status?: "CONNECTED" | "DISCONNECTED" | "ERROR";
  account_login?: string;
  account_type?: string;
  repository_count: number;
  message?: string;
};

export type GitHubRepository = { id: string; github_repository_id: number; owner: string; name: string; full_name: string; private: boolean; default_branch?: string; html_url: string };
const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

async function checked(response: Response) {
  if (!response.ok) { const body = await response.json().catch(() => null); throw new Error(body?.detail ?? "GitHub integration request failed."); }
  return response.status === 204 ? undefined : response.json();
}
export const githubApi = {
  connect: () => { window.location.assign(`${API}/api/github/connect`); },
  status: () => fetch(`${API}/api/github/status`, { cache: "no-store" }).then(checked) as Promise<GitHubStatus>,
  repositories: () => fetch(`${API}/api/github/repositories`, { cache: "no-store" }).then(checked) as Promise<GitHubRepository[]>,
  disconnect: () => fetch(`${API}/api/github/disconnect`, { method: "POST" }).then(checked),
};

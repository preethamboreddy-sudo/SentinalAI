import {
  Activity,
  FolderGit,
  LayoutDashboard,
  ShieldAlert,
  Sparkles,
} from "lucide-react";

export function MissionControlPreview() {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-sentinel-sidebar shadow-2xl">
      <div className="flex border-b border-border">
        <div className="hidden w-48 shrink-0 border-r border-border bg-sentinel-sidebar p-4 md:block">
          <div className="mb-6 flex items-center gap-2">
            <div className="flex size-7 items-center justify-center rounded-lg bg-sentinel-emerald/10">
              <ShieldAlert className="size-3.5 text-sentinel-emerald" />
            </div>
            <span className="text-xs font-semibold">SentinelAI</span>
          </div>
          <div className="space-y-1">
            {[
              { label: "Mission Control", icon: LayoutDashboard, active: true },
              { label: "Policies", icon: Sparkles, active: false },
              { label: "Risk Center", icon: ShieldAlert, active: false },
            ].map((item) => (
              <div
                key={item.label}
                className={`flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs ${
                  item.active
                    ? "bg-sentinel-surface-secondary text-sentinel-emerald"
                    : "text-muted-foreground"
                }`}
              >
                <item.icon className="size-3.5" />
                {item.label}
              </div>
            ))}
          </div>
        </div>

        <div className="min-w-0 flex-1 bg-background">
          <div className="flex h-11 items-center justify-between border-b border-border px-4">
            <div>
              <p className="text-xs font-semibold">Mission Control</p>
              <p className="text-[10px] text-muted-foreground">
                Continuously monitoring organizational trust
              </p>
            </div>
            <div className="hidden rounded-md border border-border px-2 py-1 text-[10px] text-muted-foreground sm:block">
              Ctrl K
            </div>
          </div>

          <div className="space-y-3 p-4">
            <div className="rounded-lg border border-border bg-card p-4">
              <p className="text-[10px] font-medium uppercase tracking-wider text-sentinel-emerald">
                Mission Brief
              </p>
              <p className="mt-2 text-sm font-medium">Your trust workspace is ready</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Teach policies and connect GitHub to begin.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-[140px_1fr]">
              <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border p-4 text-center">
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                  Trust
                </p>
                <p className="mt-2 text-xs text-muted-foreground">Not calculated</p>
              </div>
              <div className="rounded-lg border border-border bg-card p-4">
                <div className="mb-2 flex items-center gap-1.5">
                  <Sparkles className="size-3 text-sentinel-emerald" />
                  <p className="text-xs font-medium">AI Brief</p>
                </div>
                <p className="text-xs text-muted-foreground">
                  Upload a policy to receive intelligence.
                </p>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-lg border border-border bg-card p-4">
                <div className="mb-2 flex items-center gap-1.5">
                  <Activity className="size-3 text-sentinel-emerald" />
                  <p className="text-xs font-medium">Intelligence Feed</p>
                </div>
                <p className="text-xs text-muted-foreground">Awaiting activity</p>
              </div>
              <div className="rounded-lg border border-border bg-card p-4">
                <div className="mb-2 flex items-center gap-1.5">
                  <FolderGit className="size-3 text-sentinel-emerald" />
                  <p className="text-xs font-medium">GitHub Status</p>
                </div>
                <p className="text-xs text-muted-foreground">
                  Connect GitHub to begin verification.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

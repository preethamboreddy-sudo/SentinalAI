import { AppShell } from "@/components/layout/app-shell";
import { WorkspacePlaceholder } from "@/components/layout/workspace-placeholder";

export default function RiskCenterPage() {
  return (
    <AppShell
      title="Risk Operations"
      description="Investigate what needs attention"
    >
      <WorkspacePlaceholder
        title="No risks detected yet"
        description="Risks will appear here once policies are processed and systems are verified against your controls."
        actionLabel="Connect integrations (Phase 2)"
      />
    </AppShell>
  );
}

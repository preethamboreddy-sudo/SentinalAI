import { AppShell } from "@/components/layout/app-shell";
import { WorkspacePlaceholder } from "@/components/layout/workspace-placeholder";

export default function ReportsPage() {
  return (
    <AppShell
      title="Audit Center"
      description="Prepare audit-ready evidence"
    >
      <WorkspacePlaceholder
        title="No audit packages yet"
        description="Audit reports will be generated from verified controls, evidence, and findings once your trust posture is established."
        actionLabel="Generate report (Phase 2)"
      />
    </AppShell>
  );
}

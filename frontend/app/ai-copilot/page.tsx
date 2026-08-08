import { AppShell } from "@/components/layout/app-shell";
import { WorkspacePlaceholder } from "@/components/layout/workspace-placeholder";

export default function AiCopilotPage() {
  return (
    <AppShell
      title="AI Copilot"
      description="Your continuous compliance analyst"
    >
      <WorkspacePlaceholder
        title="AI Copilot awaiting context"
        description="Teach SentinelAI your policies and connect integrations to enable evidence-grounded compliance analysis."
        actionLabel="Start with policies (Phase 2)"
      />
    </AppShell>
  );
}

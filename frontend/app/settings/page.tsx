import { AppShell } from "@/components/layout/app-shell";
import { WorkspacePlaceholder } from "@/components/layout/workspace-placeholder";

export default function SettingsPage() {
  return (
    <AppShell title="Settings" description="Configure SentinelAI">
      <WorkspacePlaceholder
        title="Configuration coming soon"
        description="Manage integrations, organization settings, and monitoring preferences in upcoming phases."
        actionLabel="Connect GitHub (Phase 2)"
      />
    </AppShell>
  );
}

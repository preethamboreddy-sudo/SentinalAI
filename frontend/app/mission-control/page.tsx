import { AppShell } from "@/components/layout/app-shell";
import { MissionControlView } from "@/components/mission-control/mission-control-view";

export default function MissionControlPage() {
  return (
    <AppShell
      title="Mission Control"
      description="Continuously monitoring organizational trust"
    >
      <MissionControlView />
    </AppShell>
  );
}

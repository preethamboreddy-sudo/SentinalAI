import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/layout/empty-state";

interface WorkspacePlaceholderProps {
  title: string;
  description: string;
  actionLabel?: string;
}

export function WorkspacePlaceholder({
  title,
  description,
  actionLabel,
}: WorkspacePlaceholderProps) {
  return (
    <EmptyState
      title={title}
      description={description}
      action={
        actionLabel ? (
          <Button variant="outline" disabled>
            {actionLabel}
          </Button>
        ) : undefined
      }
      className="min-h-[360px]"
    />
  );
}

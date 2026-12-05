import { Badge } from "@/components/ui/badge";

const map: Record<
  string,
  { label: string; variant: "default" | "neutral" | "success" | "warning" | "danger" | "info" | "purple" | "outline" }
> = {
  draft: { label: "Draft", variant: "neutral" },
  scheduled: { label: "Scheduled", variant: "info" },
  running: { label: "Running", variant: "success" },
  paused: { label: "Paused", variant: "warning" },
  completed: { label: "Completed", variant: "default" },
  failed: { label: "Failed", variant: "danger" },
  queued: { label: "Queued", variant: "neutral" },
  submitted: { label: "Submitted", variant: "info" },
  sent: { label: "Sent", variant: "info" },
  delivered: { label: "Delivered", variant: "success" },
  read: { label: "Read", variant: "purple" },
  granted: { label: "Consented", variant: "success" },
  denied: { label: "Opted out", variant: "danger" },
  unknown: { label: "No consent", variant: "warning" },
  open: { label: "Open", variant: "warning" },
  done: { label: "Done", variant: "success" },
};

export function StatusBadge({ status }: { status: string }) {
  const config = map[status] ?? { label: status, variant: "outline" as const };
  return (
    <Badge variant={config.variant} className="capitalize">
      {config.label}
    </Badge>
  );
}

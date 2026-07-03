export function StatusPill({ status }: { status: string }) {
  const map: Record<string, string> = {
    scheduled: "bg-muted text-muted-foreground",
    "checked-in": "bg-primary/15 text-primary",
    "in-consult": "bg-[oklch(0.78_0.15_75)]/20 text-[oklch(0.45_0.12_75)] dark:text-[oklch(0.85_0.15_75)]",
    completed: "bg-[oklch(0.68_0.14_155)]/15 text-[oklch(0.45_0.13_155)] dark:text-[oklch(0.8_0.15_155)]",
    cancelled: "bg-destructive/10 text-destructive",
    pending: "bg-muted text-muted-foreground",
    ready: "bg-primary/15 text-primary",
    dispensed: "bg-[oklch(0.68_0.14_155)]/15 text-[oklch(0.45_0.13_155)] dark:text-[oklch(0.8_0.15_155)]",
    ordered: "bg-muted text-muted-foreground",
    collected: "bg-primary/15 text-primary",
    processing: "bg-[oklch(0.78_0.15_75)]/20 text-[oklch(0.45_0.12_75)] dark:text-[oklch(0.85_0.15_75)]",
    resulted: "bg-[oklch(0.68_0.14_155)]/15 text-[oklch(0.45_0.13_155)] dark:text-[oklch(0.8_0.15_155)]",
    active: "bg-primary/15 text-primary",
    admitted: "bg-[oklch(0.78_0.15_75)]/20 text-[oklch(0.45_0.12_75)] dark:text-[oklch(0.85_0.15_75)]",
    discharged: "bg-muted text-muted-foreground",
  };
  const cls = map[status] ?? "bg-muted text-muted-foreground";
  return <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${cls}`}>{status}</span>;
}

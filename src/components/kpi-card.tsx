import { cn } from "@/lib/utils";

type Tone = "primary" | "success" | "warning" | "destructive";

const toneStyles: Record<Tone, string> = {
  primary: "text-primary bg-primary/10",
  success: "text-[oklch(0.45_0.13_155)] dark:text-[oklch(0.8_0.15_155)] bg-[oklch(0.68_0.14_155)]/12",
  warning: "text-[oklch(0.45_0.12_75)] dark:text-[oklch(0.85_0.15_75)] bg-[oklch(0.78_0.15_75)]/15",
  destructive: "text-destructive bg-destructive/10",
};

export function KpiCard({
  label, value, delta, tone = "primary",
}: { label: string; value: string; delta?: string; tone?: Tone }) {
  return (
    <div className="card-elevated stat-gradient p-5">
      <div className="flex items-start justify-between">
        <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{label}</span>
        {delta && (
          <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-semibold", toneStyles[tone])}>
            {delta}
          </span>
        )}
      </div>
      <div className="mt-3 text-3xl font-semibold tracking-tight">{value}</div>
    </div>
  );
}

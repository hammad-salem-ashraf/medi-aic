import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/page-header";
import { appointments } from "@/lib/mock-data";
import { Button } from "@/components/ui/button";
import { StatusPill } from "./index";
import { Plus } from "lucide-react";

export const Route = createFileRoute("/_authenticated/appointments")({
  head: () => ({ meta: [{ title: "Appointments — MediTrust" }] }),
  component: AppointmentsPage,
});

function AppointmentsPage() {
  const byHour = new Map<number, typeof appointments>();
  for (const a of appointments) {
    const h = new Date(a.time).getHours();
    byHour.set(h, [...(byHour.get(h) ?? []), a]);
  }
  const hours = Array.from({ length: 10 }, (_, i) => i + 8);

  return (
    <div>
      <PageHeader
        title="Appointments"
        description={`${appointments.length} scheduled today`}
        actions={<Button size="sm"><Plus className="mr-1.5 h-4 w-4" /> Book appointment</Button>}
      />
      <div className="card-elevated overflow-hidden">
        {hours.map((h) => {
          const items = byHour.get(h) ?? [];
          return (
            <div key={h} className="flex border-b border-border last:border-b-0">
              <div className="w-20 shrink-0 border-r border-border bg-muted/40 px-4 py-3 text-xs font-semibold tabular-nums text-muted-foreground">
                {String(h).padStart(2, "0")}:00
              </div>
              <div className="flex flex-1 flex-wrap gap-2 p-3">
                {items.length ? items.map((a) => (
                  <div key={a.id} className="min-w-64 flex-1 rounded-md border border-border bg-card p-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold tabular-nums text-muted-foreground">
                        {new Date(a.time).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} · {a.duration}m
                      </span>
                      <StatusPill status={a.status} />
                    </div>
                    <div className="mt-1.5 text-sm font-medium">{a.patientName}</div>
                    <div className="text-xs text-muted-foreground">{a.department} · {a.reason}</div>
                  </div>
                )) : <div className="flex-1 text-xs text-muted-foreground">—</div>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

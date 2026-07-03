import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/page-header";
import { appointments } from "@/lib/mock-data";
import { StatusPill } from "./index";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/opd")({
  head: () => ({ meta: [{ title: "OPD Queue — MediTrust" }] }),
  component: OpdPage,
});

function OpdPage() {
  const columns = [
    { key: "checked-in", title: "Waiting" },
    { key: "in-consult", title: "In consult" },
    { key: "scheduled", title: "Scheduled" },
    { key: "completed", title: "Done" },
  ] as const;

  return (
    <div>
      <PageHeader title="OPD Queue" description="Live outpatient department flow" />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {columns.map(col => {
          const items = appointments.filter(a => a.status === col.key);
          return (
            <div key={col.key} className="card-elevated flex flex-col">
              <div className="flex items-center justify-between border-b border-border px-4 py-3">
                <div>
                  <div className="text-sm font-semibold">{col.title}</div>
                  <div className="text-xs text-muted-foreground">{items.length} patient{items.length === 1 ? "" : "s"}</div>
                </div>
              </div>
              <ul className="flex-1 space-y-2 p-3">
                {items.length ? items.map(a => (
                  <li key={a.id} className="rounded-md border border-border bg-card p-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">{a.patientName}</span>
                      <StatusPill status={a.status} />
                    </div>
                    <div className="mt-1 text-xs text-muted-foreground">
                      {new Date(a.time).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} · {a.department}
                    </div>
                    <div className="mt-2 flex gap-2">
                      {col.key === "checked-in" && <Button size="sm" variant="default" className="h-7 text-xs">Call in</Button>}
                      {col.key === "in-consult" && <Button size="sm" variant="outline" className="h-7 text-xs">Complete</Button>}
                      {col.key === "scheduled" && <Button size="sm" variant="outline" className="h-7 text-xs">Check in</Button>}
                    </div>
                  </li>
                )) : <li className="rounded-md border border-dashed border-border p-6 text-center text-xs text-muted-foreground">No patients</li>}
              </ul>
            </div>
          );
        })}
      </div>
    </div>
  );
}

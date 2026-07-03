import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/page-header";
import { StatusPill } from "@/components/status-pill";
import { Button } from "@/components/ui/button";
import { useSuspenseQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { appointmentsQuery } from "@/lib/queries";
import { updateAppointmentStatus } from "@/lib/api.functions";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/opd")({
  head: () => ({ meta: [{ title: "OPD Queue — MediTrust" }] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(appointmentsQuery),
  component: OpdPage,
});

function OpdPage() {
  const { data: appointments } = useSuspenseQuery(appointmentsQuery);
  const qc = useQueryClient();
  const update = useServerFn(updateAppointmentStatus);
  const mut = useMutation({
    mutationFn: update,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["appointments"] }); toast.success("Status updated"); },
    onError: (e: Error) => toast.error(e.message),
  });

  const today = new Date().toDateString();
  const todays = appointments.filter((a) => new Date(a.scheduled_at).toDateString() === today);
  const columns = [
    { key: "scheduled", title: "Scheduled", next: "checked-in", nextLabel: "Check in" },
    { key: "checked-in", title: "Waiting", next: "in-consult", nextLabel: "Call in" },
    { key: "in-consult", title: "In consult", next: "completed", nextLabel: "Complete" },
    { key: "completed", title: "Done", next: null, nextLabel: null },
  ] as const;

  return (
    <div>
      <PageHeader title="OPD Queue" description={`Live outpatient flow · ${todays.length} today`} />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {columns.map((col) => {
          const items = todays.filter((a) => a.status === col.key);
          return (
            <div key={col.key} className="card-elevated flex flex-col">
              <div className="flex items-center justify-between border-b border-border px-4 py-3">
                <div>
                  <div className="text-sm font-semibold">{col.title}</div>
                  <div className="text-xs text-muted-foreground">{items.length} patient{items.length === 1 ? "" : "s"}</div>
                </div>
              </div>
              <ul className="flex-1 space-y-2 p-3">
                {items.length ? items.map((a) => (
                  <li key={a.id} className="rounded-md border border-border bg-card p-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">{a.patient?.name ?? "—"}</span>
                      <StatusPill status={a.status} />
                    </div>
                    <div className="mt-1 text-xs text-muted-foreground">
                      {new Date(a.scheduled_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} · {a.department ?? "—"}
                    </div>
                    {col.next && (
                      <div className="mt-2">
                        <Button size="sm" variant="default" className="h-7 text-xs" onClick={() => mut.mutate({ data: { id: a.id, status: col.next! } })}>
                          {col.nextLabel}
                        </Button>
                      </div>
                    )}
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

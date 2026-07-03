import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { StatusPill } from "@/components/status-pill";
import { Plus } from "lucide-react";
import { useSuspenseQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { appointmentsQuery, patientsQuery } from "@/lib/queries";
import { createAppointment } from "@/lib/api.functions";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/appointments")({
  head: () => ({ meta: [{ title: "Appointments — MediTrust" }] }),
  loader: ({ context }) => Promise.all([
    context.queryClient.ensureQueryData(appointmentsQuery),
    context.queryClient.ensureQueryData(patientsQuery),
  ]),
  component: AppointmentsPage,
});

function AppointmentsPage() {
  const { data: appointments } = useSuspenseQuery(appointmentsQuery);
  const today = new Date().toDateString();
  const todays = appointments.filter((a) => new Date(a.scheduled_at).toDateString() === today);

  const byHour = new Map<number, typeof todays>();
  for (const a of todays) {
    const h = new Date(a.scheduled_at).getHours();
    byHour.set(h, [...(byHour.get(h) ?? []), a]);
  }
  const hours = Array.from({ length: 12 }, (_, i) => i + 7);

  return (
    <div>
      <PageHeader
        title="Appointments"
        description={`${todays.length} scheduled today · ${appointments.length} total`}
        actions={<BookAppointmentDialog />}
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
                        {new Date(a.scheduled_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </span>
                      <StatusPill status={a.status} />
                    </div>
                    <div className="mt-1.5 text-sm font-medium">{a.patient?.name ?? "—"}</div>
                    <div className="text-xs text-muted-foreground">{a.department ?? "—"} · {a.reason ?? ""}</div>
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

function BookAppointmentDialog() {
  const [open, setOpen] = useState(false);
  const { data: patients } = useSuspenseQuery(patientsQuery);
  const [form, setForm] = useState({ patient_id: "", scheduled_at: "", department: "", reason: "", doctor: "Dr. Idris" });
  const qc = useQueryClient();
  const create = useServerFn(createAppointment);
  const mut = useMutation({
    mutationFn: create,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["appointments"] });
      setOpen(false);
      toast.success("Appointment booked");
    },
    onError: (e: Error) => toast.error(e.message),
  });
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button size="sm"><Plus className="mr-1.5 h-4 w-4" /> Book appointment</Button></DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Book appointment</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <div>
            <Label>Patient</Label>
            <Select value={form.patient_id} onValueChange={(v) => setForm({ ...form, patient_id: v })}>
              <SelectTrigger><SelectValue placeholder="Select patient" /></SelectTrigger>
              <SelectContent>
                {patients.map((p) => <SelectItem key={p.id} value={p.id}>{p.name} · {p.mrn}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div><Label>When</Label><Input type="datetime-local" value={form.scheduled_at} onChange={(e) => setForm({ ...form, scheduled_at: e.target.value })} /></div>
          <div><Label>Department</Label><Input value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} /></div>
          <div><Label>Doctor</Label><Input value={form.doctor} onChange={(e) => setForm({ ...form, doctor: e.target.value })} /></div>
          <div><Label>Reason</Label><Input value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} /></div>
        </div>
        <DialogFooter>
          <Button disabled={!form.patient_id || !form.scheduled_at || mut.isPending} onClick={() => mut.mutate({ data: {
            patient_id: form.patient_id,
            scheduled_at: new Date(form.scheduled_at).toISOString(),
            department: form.department || undefined,
            doctor: form.doctor || undefined,
            reason: form.reason || undefined,
          } })}>{mut.isPending ? "Booking…" : "Book"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

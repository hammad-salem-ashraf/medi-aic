import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useSuspenseQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { radiologyOrdersQuery, patientsQuery } from "@/lib/queries";
import { createRadiologyOrder, updateRadiologyOrder } from "@/lib/api.functions";
import { toast } from "sonner";
import { Plus, ScanLine } from "lucide-react";
import { useState } from "react";

export const Route = createFileRoute("/_authenticated/radiology")({
  head: () => ({ meta: [{ title: "Radiology — MediTrust" }] }),
  loader: ({ context }) => Promise.all([
    context.queryClient.ensureQueryData(radiologyOrdersQuery),
    context.queryClient.ensureQueryData(patientsQuery),
  ]),
  component: RadiologyPage,
});

const flow: Record<string, string | null> = {
  ordered: "scheduled",
  scheduled: "in_progress",
  in_progress: "completed",
  completed: null,
};

function RadiologyPage() {
  const { data: orders } = useSuspenseQuery(radiologyOrdersQuery);
  const qc = useQueryClient();
  const update = useServerFn(updateRadiologyOrder);
  const mut = useMutation({
    mutationFn: update,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["radiology_orders"] }); toast.success("Updated"); },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <div>
      <PageHeader
        title="Radiology"
        description={`${orders.filter(o => o.status !== "completed").length} in progress · ${orders.length} total`}
        actions={<NewRadiologyOrder />}
      />
      <div className="card-elevated overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-xs uppercase text-muted-foreground">
            <tr>
              <th className="px-4 py-3 text-left">Patient</th>
              <th className="px-4 py-3 text-left">Modality</th>
              <th className="px-4 py-3 text-left">Body part</th>
              <th className="px-4 py-3 text-left">Priority</th>
              <th className="px-4 py-3 text-left">Status</th>
              <th className="px-4 py-3 text-left">Findings</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {orders.length === 0 && <tr><td colSpan={7} className="p-8 text-center text-sm text-muted-foreground">No imaging orders</td></tr>}
            {orders.map((o) => {
              const next = flow[o.status];
              return (
                <tr key={o.id} className="hover:bg-muted/40">
                  <td className="px-4 py-3 font-medium">{o.patient?.name ?? "—"}</td>
                  <td className="px-4 py-3 inline-flex items-center gap-1.5"><ScanLine className="h-3.5 w-3.5 text-muted-foreground" />{o.modality}</td>
                  <td className="px-4 py-3 text-muted-foreground">{o.body_part ?? "—"}</td>
                  <td className="px-4 py-3">
                    <Badge variant={o.priority === "stat" ? "destructive" : o.priority === "urgent" ? "secondary" : "outline"} className="uppercase text-[10px]">
                      {o.priority}
                    </Badge>
                  </td>
                  <td className="px-4 py-3"><Badge variant="secondary">{o.status.replace("_", " ")}</Badge></td>
                  <td className="px-4 py-3 text-xs text-muted-foreground max-w-[240px] truncate">{o.findings ?? "—"}</td>
                  <td className="px-4 py-3 text-right">
                    {next && <Button size="sm" className="h-7 text-xs" disabled={mut.isPending} onClick={() => mut.mutate({ data: { id: o.id, status: next } })}>Advance</Button>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function NewRadiologyOrder() {
  const { data: patients } = useSuspenseQuery(patientsQuery);
  const [open, setOpen] = useState(false);
  const [patientId, setPatientId] = useState("");
  const [modality, setModality] = useState("X-Ray");
  const [bodyPart, setBodyPart] = useState("");
  const [priority, setPriority] = useState<"routine" | "urgent" | "stat">("routine");
  const qc = useQueryClient();
  const create = useServerFn(createRadiologyOrder);
  const mut = useMutation({
    mutationFn: create,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["radiology_orders"] });
      toast.success("Order created"); setOpen(false); setPatientId(""); setBodyPart("");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button size="sm"><Plus className="mr-1 h-4 w-4" />New order</Button></DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>New imaging order</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <div>
            <Label>Patient</Label>
            <Select value={patientId} onValueChange={setPatientId}>
              <SelectTrigger><SelectValue placeholder="Select patient" /></SelectTrigger>
              <SelectContent>{patients.map(p => <SelectItem key={p.id} value={p.id}>{p.name} · {p.mrn}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Modality</Label>
              <Select value={modality} onValueChange={setModality}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {["X-Ray","CT","MRI","Ultrasound","Mammography","Fluoroscopy","PET"].map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Priority</Label>
              <Select value={priority} onValueChange={(v) => setPriority(v as typeof priority)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="routine">Routine</SelectItem>
                  <SelectItem value="urgent">Urgent</SelectItem>
                  <SelectItem value="stat">STAT</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div><Label>Body part / region</Label><Input value={bodyPart} onChange={(e) => setBodyPart(e.target.value)} placeholder="e.g. Chest PA" /></div>
        </div>
        <DialogFooter>
          <Button disabled={!patientId || mut.isPending} onClick={() => mut.mutate({ data: { patient_id: patientId, modality, body_part: bodyPart || undefined, priority } })}>
            Create order
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

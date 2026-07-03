import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";
import { UserPlus } from "lucide-react";
import { useSuspenseQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { patientsQuery } from "@/lib/queries";
import { createPatient } from "@/lib/api.functions";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/patients")({
  head: () => ({ meta: [{ title: "Patients — MediTrust" }, { name: "description", content: "Patient registry, search, and records." }] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(patientsQuery),
  component: PatientsPage,
});

function PatientsPage() {
  const [q, setQ] = useState("");
  const { data: patients } = useSuspenseQuery(patientsQuery);
  const filtered = patients.filter((p) =>
    [p.name, p.mrn, p.phone ?? ""].some((s) => s.toLowerCase().includes(q.toLowerCase())),
  );
  return (
    <div>
      <PageHeader
        title="Patients"
        description={`${patients.length} registered · ${patients.filter((p) => p.status === "admitted").length} admitted`}
        actions={<NewPatientDialog />}
      />
      <div className="mb-4 flex gap-2">
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, MRN, phone…" className="max-w-md" />
      </div>
      <div className="card-elevated overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              <th className="px-4 py-3 text-left font-medium">MRN</th>
              <th className="px-4 py-3 text-left font-medium">Patient</th>
              <th className="px-4 py-3 text-left font-medium">Sex</th>
              <th className="px-4 py-3 text-left font-medium">Blood</th>
              <th className="px-4 py-3 text-left font-medium">Conditions</th>
              <th className="px-4 py-3 text-left font-medium">Insurance</th>
              <th className="px-4 py-3 text-left font-medium">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filtered.length === 0 && (
              <tr><td colSpan={7} className="p-8 text-center text-sm text-muted-foreground">
                No patients yet. Use "Register patient" or seed demo data in Settings.
              </td></tr>
            )}
            {filtered.map((p) => (
              <tr key={p.id} className="hover:bg-muted/40">
                <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{p.mrn}</td>
                <td className="px-4 py-3">
                  <Link to="/patients/$id" params={{ id: p.id }} className="font-medium text-foreground hover:text-primary">{p.name}</Link>
                  <div className="text-xs text-muted-foreground">{p.phone}</div>
                </td>
                <td className="px-4 py-3">{p.gender ?? "—"}</td>
                <td className="px-4 py-3"><Badge variant="outline">{p.blood_type ?? "—"}</Badge></td>
                <td className="px-4 py-3">
                  {(p.conditions ?? []).length
                    ? <div className="flex flex-wrap gap-1">{(p.conditions ?? []).map((c: string) => <Badge key={c} variant="secondary" className="text-[10px]">{c}</Badge>)}</div>
                    : <span className="text-xs text-muted-foreground">—</span>}
                </td>
                <td className="px-4 py-3 text-xs text-muted-foreground">{p.insurer ?? "Self-pay"}</td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${
                    p.status === "admitted" ? "bg-[oklch(0.78_0.15_75)]/20 text-[oklch(0.45_0.12_75)] dark:text-[oklch(0.85_0.15_75)]" :
                    p.status === "discharged" ? "bg-muted text-muted-foreground" :
                    "bg-primary/15 text-primary"
                  }`}>{p.status}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function NewPatientDialog() {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", gender: "", blood_type: "", phone: "", insurer: "", conditions: "", allergies: "" });
  const qc = useQueryClient();
  const create = useServerFn(createPatient);
  const mut = useMutation({
    mutationFn: create,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["patients"] });
      setOpen(false);
      setForm({ name: "", gender: "", blood_type: "", phone: "", insurer: "", conditions: "", allergies: "" });
      toast.success("Patient registered");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm"><UserPlus className="mr-1.5 h-4 w-4" /> Register patient</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Register patient</DialogTitle></DialogHeader>
        <div className="grid grid-cols-2 gap-3">
          <div className="col-span-2"><Label>Full name</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
          <div><Label>Sex</Label><Input placeholder="M / F / O" value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value.toUpperCase() })} /></div>
          <div><Label>Blood type</Label><Input value={form.blood_type} onChange={(e) => setForm({ ...form, blood_type: e.target.value })} /></div>
          <div><Label>Phone</Label><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
          <div><Label>Insurer</Label><Input value={form.insurer} onChange={(e) => setForm({ ...form, insurer: e.target.value })} /></div>
          <div className="col-span-2"><Label>Conditions (comma-sep)</Label><Input value={form.conditions} onChange={(e) => setForm({ ...form, conditions: e.target.value })} /></div>
          <div className="col-span-2"><Label>Allergies (comma-sep)</Label><Input value={form.allergies} onChange={(e) => setForm({ ...form, allergies: e.target.value })} /></div>
        </div>
        <DialogFooter>
          <Button onClick={() => mut.mutate({ data: {
            name: form.name,
            gender: (["M","F","O"].includes(form.gender) ? form.gender : undefined) as "M"|"F"|"O"|undefined,
            blood_type: form.blood_type || undefined,
            phone: form.phone || undefined,
            insurer: form.insurer || undefined,
            conditions: form.conditions.split(",").map(s => s.trim()).filter(Boolean),
            allergies: form.allergies.split(",").map(s => s.trim()).filter(Boolean),
          } })} disabled={!form.name || mut.isPending}>
            {mut.isPending ? "Saving…" : "Register"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

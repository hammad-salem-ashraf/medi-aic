import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useSuspenseQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { bloodUnitsQuery, bloodRequestsQuery, patientsQuery } from "@/lib/queries";
import { createBloodUnit, updateBloodUnitStatus, createBloodRequest, updateBloodRequestStatus } from "@/lib/api.functions";
import { toast } from "sonner";
import { Plus, Droplet } from "lucide-react";
import { useState } from "react";

export const Route = createFileRoute("/_authenticated/blood-bank")({
  head: () => ({ meta: [{ title: "Blood Bank — MediTrust" }] }),
  loader: ({ context }) => Promise.all([
    context.queryClient.ensureQueryData(bloodUnitsQuery),
    context.queryClient.ensureQueryData(bloodRequestsQuery),
    context.queryClient.ensureQueryData(patientsQuery),
  ]),
  component: BloodBankPage,
});

const GROUPS = ["O+","O-","A+","A-","B+","B-","AB+","AB-"];
const COMPONENTS = ["whole","rbc","plasma","platelets","cryoprecipitate"];

const reqFlow: Record<string, string | null> = {
  pending: "crossmatch",
  crossmatch: "issued",
  issued: null,
  cancelled: null,
};

function BloodBankPage() {
  const { data: units } = useSuspenseQuery(bloodUnitsQuery);
  const { data: requests } = useSuspenseQuery(bloodRequestsQuery);
  const available = units.filter(u => u.status === "available").length;

  return (
    <div>
      <PageHeader
        title="Blood Bank"
        description={`${available} units available · ${requests.filter(r => r.status !== "issued" && r.status !== "cancelled").length} open requests`}
      />
      <Tabs defaultValue="inventory">
        <TabsList>
          <TabsTrigger value="inventory">Blood inventory</TabsTrigger>
          <TabsTrigger value="requests">Requests</TabsTrigger>
        </TabsList>

        <TabsContent value="inventory" className="mt-4 space-y-4">
          <div className="grid grid-cols-4 gap-3 md:grid-cols-8">
            {GROUPS.map(g => {
              const n = units.filter(u => u.blood_group === g && u.status === "available").length;
              return (
                <div key={g} className="card-elevated flex flex-col items-center p-3">
                  <Droplet className="mb-1 h-4 w-4 text-destructive" />
                  <span className="font-mono text-sm font-semibold">{g}</span>
                  <span className={`text-xs ${n === 0 ? "text-destructive" : "text-muted-foreground"}`}>{n} units</span>
                </div>
              );
            })}
          </div>

          <div className="card-elevated overflow-hidden">
            <div className="flex items-center justify-between border-b border-border p-3">
              <span className="text-sm font-medium">All units</span>
              <NewBloodUnit />
            </div>
            <table className="w-full text-sm">
              <thead className="bg-muted/50 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 text-left">Group</th>
                  <th className="px-4 py-3 text-left">Component</th>
                  <th className="px-4 py-3 text-left">Volume</th>
                  <th className="px-4 py-3 text-left">Donor</th>
                  <th className="px-4 py-3 text-left">Expires</th>
                  <th className="px-4 py-3 text-left">Location</th>
                  <th className="px-4 py-3 text-left">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {units.length === 0 && <tr><td colSpan={8} className="p-8 text-center text-sm text-muted-foreground">No units in stock</td></tr>}
                {units.map(u => <BloodUnitRow key={u.id} u={u} />)}
              </tbody>
            </table>
          </div>
        </TabsContent>

        <TabsContent value="requests" className="mt-4 space-y-4">
          <div className="flex justify-end"><NewBloodRequest /></div>
          <div className="card-elevated overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 text-left">Patient</th>
                  <th className="px-4 py-3 text-left">Group</th>
                  <th className="px-4 py-3 text-left">Component</th>
                  <th className="px-4 py-3 text-left">Units</th>
                  <th className="px-4 py-3 text-left">Priority</th>
                  <th className="px-4 py-3 text-left">Requested by</th>
                  <th className="px-4 py-3 text-left">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {requests.length === 0 && <tr><td colSpan={8} className="p-8 text-center text-sm text-muted-foreground">No requests</td></tr>}
                {requests.map(r => <BloodRequestRow key={r.id} r={r} />)}
              </tbody>
            </table>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

type UnitRow = { id: string; blood_group: string; component: string; volume_ml: number; donor_ref: string | null; expires_at: string | null; location: string | null; status: string };
function BloodUnitRow({ u }: { u: UnitRow }) {
  const qc = useQueryClient();
  const update = useServerFn(updateBloodUnitStatus);
  const mut = useMutation({
    mutationFn: update,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["blood_units"] }); toast.success("Updated"); },
    onError: (e: Error) => toast.error(e.message),
  });
  const badgeVariant = u.status === "expired" ? "destructive" : u.status === "issued" ? "outline" : "secondary";
  return (
    <tr className="hover:bg-muted/40">
      <td className="px-4 py-3 font-mono font-semibold">{u.blood_group}</td>
      <td className="px-4 py-3 capitalize">{u.component}</td>
      <td className="px-4 py-3 text-muted-foreground">{u.volume_ml} ml</td>
      <td className="px-4 py-3 text-xs font-mono text-muted-foreground">{u.donor_ref ?? "—"}</td>
      <td className="px-4 py-3 text-xs text-muted-foreground">{u.expires_at ? new Date(u.expires_at).toLocaleDateString() : "—"}</td>
      <td className="px-4 py-3 text-muted-foreground">{u.location ?? "—"}</td>
      <td className="px-4 py-3"><Badge variant={badgeVariant}>{u.status}</Badge></td>
      <td className="px-4 py-3 text-right space-x-1">
        {u.status === "available" && <Button size="sm" variant="outline" className="h-7 text-xs" disabled={mut.isPending} onClick={() => mut.mutate({ data: { id: u.id, status: "reserved" } })}>Reserve</Button>}
        {u.status === "reserved" && <Button size="sm" className="h-7 text-xs" disabled={mut.isPending} onClick={() => mut.mutate({ data: { id: u.id, status: "issued" } })}>Issue</Button>}
        {u.status !== "expired" && u.status !== "issued" && <Button size="sm" variant="ghost" className="h-7 text-xs" disabled={mut.isPending} onClick={() => mut.mutate({ data: { id: u.id, status: "expired" } })}>Discard</Button>}
      </td>
    </tr>
  );
}

type ReqRow = { id: string; patient?: { name: string } | null; blood_group: string; component: string; units_needed: number; priority: string; requested_by: string | null; status: string };
function BloodRequestRow({ r }: { r: ReqRow }) {
  const qc = useQueryClient();
  const update = useServerFn(updateBloodRequestStatus);
  const mut = useMutation({
    mutationFn: update,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["blood_requests"] }); toast.success("Updated"); },
    onError: (e: Error) => toast.error(e.message),
  });
  const next = reqFlow[r.status];
  return (
    <tr className="hover:bg-muted/40">
      <td className="px-4 py-3 font-medium">{r.patient?.name ?? "—"}</td>
      <td className="px-4 py-3 font-mono font-semibold">{r.blood_group}</td>
      <td className="px-4 py-3 capitalize">{r.component}</td>
      <td className="px-4 py-3 tabular-nums">{r.units_needed}</td>
      <td className="px-4 py-3">
        <Badge variant={r.priority === "stat" ? "destructive" : r.priority === "urgent" ? "secondary" : "outline"} className="uppercase text-[10px]">{r.priority}</Badge>
      </td>
      <td className="px-4 py-3 text-xs text-muted-foreground">{r.requested_by ?? "—"}</td>
      <td className="px-4 py-3"><Badge variant="secondary">{r.status}</Badge></td>
      <td className="px-4 py-3 text-right">
        {next && <Button size="sm" className="h-7 text-xs" disabled={mut.isPending} onClick={() => mut.mutate({ data: { id: r.id, status: next } })}>Advance</Button>}
      </td>
    </tr>
  );
}

function NewBloodUnit() {
  const [open, setOpen] = useState(false);
  const [group, setGroup] = useState("O+");
  const [component, setComponent] = useState("whole");
  const [volume, setVolume] = useState(450);
  const [donor, setDonor] = useState("");
  const [location, setLocation] = useState("Fridge A");
  const qc = useQueryClient();
  const create = useServerFn(createBloodUnit);
  const mut = useMutation({
    mutationFn: create,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["blood_units"] }); toast.success("Unit added"); setOpen(false); setDonor(""); },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button size="sm" variant="outline"><Plus className="mr-1 h-4 w-4" />Add unit</Button></DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Register blood unit</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Group</Label>
              <Select value={group} onValueChange={setGroup}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{GROUPS.map(g => <SelectItem key={g} value={g}>{g}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div>
              <Label>Component</Label>
              <Select value={component} onValueChange={setComponent}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{COMPONENTS.map(c => <SelectItem key={c} value={c} className="capitalize">{c}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label>Volume (ml)</Label><Input type="number" value={volume} onChange={(e) => setVolume(parseInt(e.target.value || "0"))} /></div>
            <div><Label>Location</Label><Input value={location} onChange={(e) => setLocation(e.target.value)} /></div>
          </div>
          <div><Label>Donor ref</Label><Input value={donor} onChange={(e) => setDonor(e.target.value)} placeholder="D-2210" /></div>
        </div>
        <DialogFooter>
          <Button disabled={mut.isPending} onClick={() => {
            const collected = new Date();
            const expires = new Date(); expires.setDate(expires.getDate() + 35);
            mut.mutate({ data: { blood_group: group, component, volume_ml: volume, donor_ref: donor || undefined, location, collected_at: collected.toISOString(), expires_at: expires.toISOString() } });
          }}>Add unit</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function NewBloodRequest() {
  const { data: patients } = useSuspenseQuery(patientsQuery);
  const [open, setOpen] = useState(false);
  const [patientId, setPatientId] = useState("");
  const [group, setGroup] = useState("O+");
  const [component, setComponent] = useState("whole");
  const [units, setUnits] = useState(1);
  const [priority, setPriority] = useState<"routine" | "urgent" | "stat">("routine");
  const qc = useQueryClient();
  const create = useServerFn(createBloodRequest);
  const mut = useMutation({
    mutationFn: create,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["blood_requests"] }); toast.success("Request created"); setOpen(false); setPatientId(""); },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button size="sm"><Plus className="mr-1 h-4 w-4" />New request</Button></DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Request blood</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <div>
            <Label>Patient</Label>
            <Select value={patientId} onValueChange={setPatientId}>
              <SelectTrigger><SelectValue placeholder="Select patient" /></SelectTrigger>
              <SelectContent>{patients.map(p => <SelectItem key={p.id} value={p.id}>{p.name} · {p.mrn}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <Label>Group</Label>
              <Select value={group} onValueChange={setGroup}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{GROUPS.map(g => <SelectItem key={g} value={g}>{g}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div>
              <Label>Component</Label>
              <Select value={component} onValueChange={setComponent}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{COMPONENTS.map(c => <SelectItem key={c} value={c} className="capitalize">{c}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div><Label>Units</Label><Input type="number" min={1} value={units} onChange={(e) => setUnits(parseInt(e.target.value || "1"))} /></div>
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
        <DialogFooter>
          <Button disabled={!patientId || mut.isPending} onClick={() => mut.mutate({ data: { patient_id: patientId, blood_group: group, component, units_needed: units, priority } })}>
            Create request
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

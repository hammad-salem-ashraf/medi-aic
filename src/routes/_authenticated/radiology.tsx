import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useSuspenseQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { radiologyOrdersQuery, patientsQuery, meQuery } from "@/lib/queries";
import {
  createRadiologyOrder, updateRadiologyOrder, listRadiologyOrders,
  scheduleRadiologyStudy, uploadRadiologyReport, getRadiologyReportUrl,
} from "@/lib/api.functions";
import { toast } from "sonner";
import { Plus, ScanLine, CalendarClock, Upload, FileText } from "lucide-react";
import { useState } from "react";

export const Route = createFileRoute("/_authenticated/radiology")({
  head: () => ({ meta: [{ title: "Radiology — MediTrust" }] }),
  loader: ({ context }) => Promise.all([
    context.queryClient.ensureQueryData(radiologyOrdersQuery),
    context.queryClient.ensureQueryData(patientsQuery),
    context.queryClient.ensureQueryData(meQuery),
  ]),
  component: RadiologyPage,
});

const flow: Record<string, string | null> = {
  ordered: "scheduled",
  scheduled: "in_progress",
  in_progress: "completed",
  completed: null,
};

type RadOrder = Awaited<ReturnType<typeof listRadiologyOrders>>[number];

function RadiologyPage() {
  const { data: orders } = useSuspenseQuery(radiologyOrdersQuery);
  const { data: me } = useSuspenseQuery(meQuery);
  const roles = new Set(me.roles);
  const canOrder = roles.has("doctor") || roles.has("admin") || roles.has("radiologist");
  const canSchedule = roles.has("radiologist") || roles.has("admin");
  const canUpload = roles.has("radiologist") || roles.has("admin");
  const canAdvance = roles.has("radiologist") || roles.has("admin") || roles.has("doctor");

  const qc = useQueryClient();
  const update = useServerFn(updateRadiologyOrder);
  const advance = useMutation({
    mutationFn: update,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["radiology_orders"] }); toast.success("Updated"); },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <div>
      <PageHeader
        title="Radiology"
        description={`${orders.filter(o => o.status !== "completed").length} in progress · ${orders.length} total`}
        actions={canOrder ? <NewRadiologyOrder /> : null}
      />
      <div className="card-elevated overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-xs uppercase text-muted-foreground">
            <tr>
              <th className="px-4 py-3 text-left">Patient</th>
              <th className="px-4 py-3 text-left">Study</th>
              <th className="px-4 py-3 text-left">Priority</th>
              <th className="px-4 py-3 text-left">Scheduled</th>
              <th className="px-4 py-3 text-left">Status</th>
              <th className="px-4 py-3 text-left">Report</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {orders.length === 0 && <tr><td colSpan={7} className="p-8 text-center text-sm text-muted-foreground">No imaging orders</td></tr>}
            {orders.map((o) => {
              const next = flow[o.status];
              return (
                <tr key={o.id} className="hover:bg-muted/40 align-top">
                  <td className="px-4 py-3 font-medium">{o.patient?.name ?? "—"}</td>
                  <td className="px-4 py-3">
                    <div className="inline-flex items-center gap-1.5"><ScanLine className="h-3.5 w-3.5 text-muted-foreground" />{o.modality}</div>
                    <div className="text-xs text-muted-foreground">{o.body_part ?? "—"}</div>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={o.priority === "stat" ? "destructive" : o.priority === "urgent" ? "secondary" : "outline"} className="uppercase text-[10px]">
                      {o.priority}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">
                    {o.scheduled_at ? new Date(o.scheduled_at).toLocaleString() : "—"}
                  </td>
                  <td className="px-4 py-3"><Badge variant="secondary">{o.status.replace("_", " ")}</Badge></td>
                  <td className="px-4 py-3 text-xs">
                    {o.report_path
                      ? <ViewReportButton id={o.id} filename={o.report_filename ?? "report"} />
                      : <span className="text-muted-foreground">—</span>}
                    {o.findings && <div className="text-muted-foreground max-w-[220px] truncate mt-1">{o.findings}</div>}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex gap-1 justify-end">
                      {canSchedule && (o.status === "ordered" || o.status === "scheduled") && <ScheduleDialog order={o} />}
                      {canUpload && o.status !== "completed" && <UploadReportDialog order={o} />}
                      {canAdvance && next && (
                        <Button size="sm" variant="outline" className="h-7 text-xs" disabled={advance.isPending} onClick={() => advance.mutate({ data: { id: o.id, status: next } })}>
                          Advance
                        </Button>
                      )}
                    </div>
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

function ViewReportButton({ id, filename }: { id: string; filename: string }) {
  const getUrl = useServerFn(getRadiologyReportUrl);
  const [loading, setLoading] = useState(false);
  const open = async () => {
    setLoading(true);
    try {
      const { url } = await getUrl({ data: { id } });
      window.open(url, "_blank", "noopener,noreferrer");
    } catch (e) {
      toast.error((e as Error).message);
    } finally { setLoading(false); }
  };
  return (
    <button onClick={open} disabled={loading} className="inline-flex items-center gap-1 text-primary hover:underline">
      <FileText className="h-3.5 w-3.5" /> {filename}
    </button>
  );
}

function ScheduleDialog({ order }: { order: RadOrder }) {
  const [open, setOpen] = useState(false);
  const [when, setWhen] = useState(order.scheduled_at ? new Date(order.scheduled_at).toISOString().slice(0, 16) : "");
  const qc = useQueryClient();
  const schedule = useServerFn(scheduleRadiologyStudy);
  const mut = useMutation({
    mutationFn: schedule,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["radiology_orders"] }); toast.success("Scheduled"); setOpen(false); },
    onError: (e: Error) => toast.error(e.message),
  });
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline" className="h-7 text-xs"><CalendarClock className="mr-1 h-3.5 w-3.5" />Schedule</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Schedule study</DialogTitle></DialogHeader>
        <div className="space-y-2">
          <Label>Date & time</Label>
          <Input type="datetime-local" value={when} onChange={(e) => setWhen(e.target.value)} />
        </div>
        <DialogFooter>
          <Button disabled={!when || mut.isPending} onClick={() => mut.mutate({ data: { id: order.id, scheduled_at: new Date(when).toISOString() } })}>
            Save schedule
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function UploadReportDialog({ order }: { order: RadOrder }) {
  const [open, setOpen] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [findings, setFindings] = useState(order.findings ?? "");
  const qc = useQueryClient();
  const upload = useServerFn(uploadRadiologyReport);
  const mut = useMutation({
    mutationFn: upload,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["radiology_orders"] });
      toast.success("Report uploaded");
      setOpen(false); setFile(null);
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const submit = async () => {
    if (!file) return;
    if (file.size > 15 * 1024 * 1024) { toast.error("Max 15 MB"); return; }
    const buf = await file.arrayBuffer();
    let bin = "";
    const bytes = new Uint8Array(buf);
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    const b64 = btoa(bin);
    mut.mutate({ data: {
      id: order.id,
      filename: file.name,
      content_type: file.type || "application/octet-stream",
      data_base64: b64,
      findings: findings || undefined,
    }});
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" className="h-7 text-xs"><Upload className="mr-1 h-3.5 w-3.5" />Upload report</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Upload final report</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <div>
            <Label>Report file (PDF / DICOM / image)</Label>
            <Input type="file" accept=".pdf,.dcm,image/*" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
            <p className="text-xs text-muted-foreground mt-1">Max 15 MB. Marks the study as completed.</p>
          </div>
          <div>
            <Label>Findings summary (optional)</Label>
            <Textarea value={findings} onChange={(e) => setFindings(e.target.value)} rows={3} />
          </div>
        </div>
        <DialogFooter>
          <Button disabled={!file || mut.isPending} onClick={submit}>{mut.isPending ? "Uploading…" : "Upload & complete"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function NewRadiologyOrder() {
  const { data: patients } = useSuspenseQuery(patientsQuery);
  const [open, setOpen] = useState(false);
  const [patientId, setPatientId] = useState("");
  const [modality, setModality] = useState("X-Ray");
  const [bodyPart, setBodyPart] = useState("");
  const [priority, setPriority] = useState<"routine" | "urgent" | "stat">("routine");
  const [indications, setIndications] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const qc = useQueryClient();
  const create = useServerFn(createRadiologyOrder);
  const mut = useMutation({
    mutationFn: create,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["radiology_orders"] });
      toast.success("Order created");
      setOpen(false); setPatientId(""); setBodyPart(""); setIndications(""); setErrors({});
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const submit = () => {
    const errs: Record<string, string> = {};
    if (!patientId) errs.patientId = "Select a patient";
    const ind = indications.trim();
    if (ind.length < 3) errs.indications = "Enter clinical indications (min 3 chars)";
    if (ind.length > 1000) errs.indications = "Max 1000 characters";
    if (bodyPart.length > 120) errs.bodyPart = "Max 120 characters";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    mut.mutate({ data: {
      patient_id: patientId,
      modality,
      body_part: bodyPart.trim() || undefined,
      priority,
      clinical_indications: ind,
    }});
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button size="sm"><Plus className="mr-1 h-4 w-4" />New order</Button></DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Request imaging study</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <div>
            <Label>Patient</Label>
            <Select value={patientId} onValueChange={setPatientId}>
              <SelectTrigger><SelectValue placeholder="Select patient" /></SelectTrigger>
              <SelectContent>{patients.map(p => <SelectItem key={p.id} value={p.id}>{p.name} · {p.mrn}</SelectItem>)}</SelectContent>
            </Select>
            {errors.patientId && <p className="text-xs text-destructive mt-1">{errors.patientId}</p>}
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
          <div>
            <Label>Body part / region</Label>
            <Input value={bodyPart} maxLength={120} onChange={(e) => setBodyPart(e.target.value)} placeholder="e.g. Chest PA" />
            {errors.bodyPart && <p className="text-xs text-destructive mt-1">{errors.bodyPart}</p>}
          </div>
          <div>
            <Label>Clinical indications</Label>
            <Textarea
              value={indications}
              maxLength={1000}
              onChange={(e) => setIndications(e.target.value)}
              rows={3}
              placeholder="Symptoms, working diagnosis, relevant history…"
            />
            <p className="text-xs text-muted-foreground mt-1">{indications.length}/1000</p>
            {errors.indications && <p className="text-xs text-destructive mt-1">{errors.indications}</p>}
          </div>
        </div>
        <DialogFooter>
          <Button disabled={mut.isPending} onClick={submit}>Create order</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

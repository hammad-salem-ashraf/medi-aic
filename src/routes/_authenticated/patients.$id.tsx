import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Activity, AlertTriangle, FileText, Phone, ShieldCheck } from "lucide-react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { patientQuery, appointmentsQuery, prescriptionsQuery, labOrdersQuery } from "@/lib/queries";

export const Route = createFileRoute("/_authenticated/patients/$id")({
  loader: async ({ params, context }) => {
    const p = await context.queryClient.ensureQueryData(patientQuery(params.id));
    if (!p) throw notFound();
    await Promise.all([
      context.queryClient.ensureQueryData(appointmentsQuery),
      context.queryClient.ensureQueryData(prescriptionsQuery),
      context.queryClient.ensureQueryData(labOrdersQuery),
    ]);
  },
  head: () => ({ meta: [{ title: "Patient — MediTrust" }] }),
  notFoundComponent: () => (
    <div className="p-8 text-center text-muted-foreground">
      Patient not found. <Link to="/patients" className="text-primary underline">Back to patients</Link>
    </div>
  ),
  component: PatientDetail,
});

function PatientDetail() {
  const { id } = Route.useParams();
  const { data: patient } = useSuspenseQuery(patientQuery(id));
  const { data: allAppts } = useSuspenseQuery(appointmentsQuery);
  const { data: allRx } = useSuspenseQuery(prescriptionsQuery);
  const { data: allLabs } = useSuspenseQuery(labOrdersQuery);
  if (!patient) return null;
  const appts = allAppts.filter((a) => a.patient_id === patient.id);
  const rx = allRx.filter((r) => r.patient_id === patient.id);
  const labs = allLabs.filter((l) => l.patient_id === patient.id);

  return (
    <div>
      <PageHeader
        title={patient.name}
        description={`${patient.mrn} · ${patient.gender ?? "?"} · Blood ${patient.blood_type ?? "—"}`}
        actions={
          <>
            <Button variant="outline" size="sm"><Phone className="mr-1.5 h-3.5 w-3.5" /> Call</Button>
            <Button size="sm"><FileText className="mr-1.5 h-3.5 w-3.5" /> New note</Button>
          </>
        }
      />

      <div className="grid gap-4 lg:grid-cols-4">
        <aside className="lg:col-span-1 space-y-4">
          <div className="card-elevated p-5">
            <div className="text-xs uppercase tracking-wider text-muted-foreground">Demographics</div>
            <dl className="mt-3 space-y-2 text-sm">
              <Row label="Phone">{patient.phone ?? "—"}</Row>
              <Row label="Insurer">{patient.insurer ?? "Self-pay"}</Row>
              <Row label="Status"><Badge variant="secondary">{patient.status}</Badge></Row>
            </dl>
          </div>
          <div className="card-elevated p-5">
            <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-muted-foreground">
              <AlertTriangle className="h-3.5 w-3.5 text-destructive" /> Allergies
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {(patient.allergies ?? []).length
                ? (patient.allergies ?? []).map((a: string) => <Badge key={a} variant="destructive" className="text-[10px]">{a}</Badge>)
                : <span className="text-xs text-muted-foreground">No known allergies</span>}
            </div>
          </div>
          <div className="card-elevated p-5">
            <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-muted-foreground">
              <ShieldCheck className="h-3.5 w-3.5 text-primary" /> Chronic conditions
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {(patient.conditions ?? []).length
                ? (patient.conditions ?? []).map((c: string) => <Badge key={c} variant="secondary" className="text-[10px]">{c}</Badge>)
                : <span className="text-xs text-muted-foreground">None recorded</span>}
            </div>
          </div>
        </aside>

        <div className="lg:col-span-3">
          <Tabs defaultValue="emr">
            <TabsList>
              <TabsTrigger value="emr">EMR</TabsTrigger>
              <TabsTrigger value="visits">Visits ({appts.length})</TabsTrigger>
              <TabsTrigger value="rx">Prescriptions ({rx.length})</TabsTrigger>
              <TabsTrigger value="labs">Labs ({labs.length})</TabsTrigger>
            </TabsList>

            <TabsContent value="emr" className="card-elevated mt-4 p-5">
              <h3 className="text-sm font-semibold">SOAP note — {new Date().toLocaleDateString()}</h3>
              <div className="mt-4 space-y-4 text-sm">
                <Field label="Subjective">Patient reports mild fatigue over the past week. No chest pain, no shortness of breath at rest.</Field>
                <Field label="Objective">BP 132/84 · HR 78 · Temp 36.8°C · SpO₂ 98%. Alert, oriented, no acute distress.</Field>
                <Field label="Assessment">{(patient.conditions ?? [])[0] ?? "Well-appearing; routine follow-up."}</Field>
                <Field label="Plan">Continue current regimen. Repeat labs in 3 months. Patient education on lifestyle.</Field>
              </div>
              <div className="mt-6 flex items-center gap-2 text-xs text-muted-foreground">
                <Activity className="h-3.5 w-3.5" /> ICD-10: I10 · Signed by clinician
              </div>
            </TabsContent>

            <TabsContent value="visits" className="card-elevated mt-4">
              <ul className="divide-y divide-border">
                {appts.length ? appts.map((a) => (
                  <li key={a.id} className="flex items-center justify-between px-5 py-3 text-sm">
                    <div>
                      <div className="font-medium">{a.reason ?? "Visit"}</div>
                      <div className="text-xs text-muted-foreground">{new Date(a.scheduled_at).toLocaleString()} · {a.doctor ?? "—"}</div>
                    </div>
                    <Badge variant="outline">{a.status}</Badge>
                  </li>
                )) : <li className="p-6 text-center text-sm text-muted-foreground">No visits yet</li>}
              </ul>
            </TabsContent>

            <TabsContent value="rx" className="card-elevated mt-4">
              <ul className="divide-y divide-border">
                {rx.length ? rx.map((p) => (
                  <li key={p.id} className="flex items-center justify-between px-5 py-3 text-sm">
                    <div>
                      <div className="font-medium">{p.drug} · {p.dose}</div>
                      <div className="text-xs text-muted-foreground">{p.frequency} · {p.prescribed_by ?? "—"}</div>
                    </div>
                    <Badge variant="secondary">{p.status}</Badge>
                  </li>
                )) : <li className="p-6 text-center text-sm text-muted-foreground">No active prescriptions</li>}
              </ul>
            </TabsContent>

            <TabsContent value="labs" className="card-elevated mt-4">
              <ul className="divide-y divide-border">
                {labs.length ? labs.map((l) => (
                  <li key={l.id} className="flex items-center justify-between px-5 py-3 text-sm">
                    <div>
                      <div className="font-medium">{l.test}</div>
                      <div className="text-xs text-muted-foreground">{l.priority} · {new Date(l.created_at).toLocaleString()}</div>
                    </div>
                    <Badge variant="outline">{l.status}</Badge>
                  </li>
                )) : <li className="p-6 text-center text-sm text-muted-foreground">No lab orders</li>}
              </ul>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-2">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="text-right">{children}</dd>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</div>
      <p className="mt-1 leading-relaxed">{children}</p>
    </div>
  );
}

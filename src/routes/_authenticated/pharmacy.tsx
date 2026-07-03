import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AlertCircle } from "lucide-react";
import { useSuspenseQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { medicationsQuery, prescriptionsQuery } from "@/lib/queries";
import { updatePrescriptionStatus } from "@/lib/api.functions";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/pharmacy")({
  head: () => ({ meta: [{ title: "Pharmacy — MediTrust" }] }),
  loader: ({ context }) => Promise.all([
    context.queryClient.ensureQueryData(medicationsQuery),
    context.queryClient.ensureQueryData(prescriptionsQuery),
  ]),
  component: PharmacyPage,
});

function PharmacyPage() {
  const { data: prescriptions } = useSuspenseQuery(prescriptionsQuery);
  const { data: meds } = useSuspenseQuery(medicationsQuery);
  const qc = useQueryClient();
  const update = useServerFn(updatePrescriptionStatus);
  const mut = useMutation({
    mutationFn: update,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["prescriptions"] }); toast.success("Updated"); },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <div>
      <PageHeader title="Pharmacy" description={`${prescriptions.filter(p => p.status !== "dispensed").length} in queue · ${meds.length} SKUs`} />
      <Tabs defaultValue="queue">
        <TabsList>
          <TabsTrigger value="queue">Dispensing queue</TabsTrigger>
          <TabsTrigger value="inventory">Inventory</TabsTrigger>
        </TabsList>

        <TabsContent value="queue" className="card-elevated mt-4 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3 text-left">Patient</th>
                <th className="px-4 py-3 text-left">Drug</th>
                <th className="px-4 py-3 text-left">Dose · Freq</th>
                <th className="px-4 py-3 text-left">Prescribed by</th>
                <th className="px-4 py-3 text-left">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {prescriptions.length === 0 && <tr><td colSpan={6} className="p-8 text-center text-sm text-muted-foreground">No prescriptions</td></tr>}
              {prescriptions.map((p) => {
                const next = p.status === "pending" ? "ready" : p.status === "ready" ? "dispensed" : null;
                return (
                  <tr key={p.id} className="hover:bg-muted/40">
                    <td className="px-4 py-3 font-medium">{p.patient?.name ?? "—"}</td>
                    <td className="px-4 py-3">{p.drug}</td>
                    <td className="px-4 py-3 text-muted-foreground">{p.dose} · {p.frequency}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{p.prescribed_by ?? "—"}</td>
                    <td className="px-4 py-3"><Badge variant="secondary">{p.status}</Badge></td>
                    <td className="px-4 py-3 text-right">
                      {next && <Button size="sm" className="h-7 text-xs" disabled={mut.isPending} onClick={() => mut.mutate({ data: { id: p.id, status: next } })}>
                        {next === "ready" ? "Mark ready" : "Dispense"}
                      </Button>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </TabsContent>

        <TabsContent value="inventory" className="card-elevated mt-4 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3 text-left">Drug</th>
                <th className="px-4 py-3 text-left">SKU</th>
                <th className="px-4 py-3 text-left">Stock</th>
                <th className="px-4 py-3 text-left">Reorder at</th>
                <th className="px-4 py-3 text-left">Unit price</th>
                <th className="px-4 py-3 text-left">Alert</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {meds.length === 0 && <tr><td colSpan={6} className="p-8 text-center text-sm text-muted-foreground">No medications</td></tr>}
              {meds.map((s) => (
                <tr key={s.id} className="hover:bg-muted/40">
                  <td className="px-4 py-3 font-medium">{s.name}</td>
                  <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{s.sku}</td>
                  <td className="px-4 py-3 tabular-nums">{s.stock}</td>
                  <td className="px-4 py-3 tabular-nums text-muted-foreground">{s.reorder_level}</td>
                  <td className="px-4 py-3 tabular-nums text-muted-foreground">${Number(s.unit_price).toFixed(2)}</td>
                  <td className="px-4 py-3">
                    {s.stock <= s.reorder_level
                      ? <Badge variant="destructive"><AlertCircle className="mr-1 h-3 w-3" />Low</Badge>
                      : <Badge variant="outline">OK</Badge>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </TabsContent>
      </Tabs>
    </div>
  );
}

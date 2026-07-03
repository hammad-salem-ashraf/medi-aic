import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/page-header";
import { prescriptions, pharmacyStock } from "@/lib/mock-data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AlertCircle } from "lucide-react";

export const Route = createFileRoute("/_authenticated/pharmacy")({
  head: () => ({ meta: [{ title: "Pharmacy — MediTrust" }] }),
  component: PharmacyPage,
});

function PharmacyPage() {
  return (
    <div>
      <PageHeader title="Pharmacy" description="Dispensing queue and inventory" />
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
                <th className="px-4 py-3 text-left">Prescribed</th>
                <th className="px-4 py-3 text-left">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {prescriptions.map(p => (
                <tr key={p.id} className="hover:bg-muted/40">
                  <td className="px-4 py-3 font-medium">{p.patientName}</td>
                  <td className="px-4 py-3">{p.drug}</td>
                  <td className="px-4 py-3 text-muted-foreground">{p.dose} · {p.frequency}</td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{p.prescribedBy}</td>
                  <td className="px-4 py-3"><Badge variant="secondary">{p.status}</Badge></td>
                  <td className="px-4 py-3 text-right">
                    <Button size="sm" variant={p.status === "dispensed" ? "outline" : "default"} className="h-7 text-xs">
                      {p.status === "dispensed" ? "View" : "Dispense"}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </TabsContent>

        <TabsContent value="inventory" className="card-elevated mt-4 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3 text-left">Drug</th>
                <th className="px-4 py-3 text-left">In stock</th>
                <th className="px-4 py-3 text-left">Reorder at</th>
                <th className="px-4 py-3 text-left">Expires</th>
                <th className="px-4 py-3 text-left">Alert</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {pharmacyStock.map(s => (
                <tr key={s.drug} className="hover:bg-muted/40">
                  <td className="px-4 py-3 font-medium">{s.drug}</td>
                  <td className="px-4 py-3 tabular-nums">{s.stock}</td>
                  <td className="px-4 py-3 tabular-nums text-muted-foreground">{s.reorder}</td>
                  <td className="px-4 py-3 text-muted-foreground">{s.expires}</td>
                  <td className="px-4 py-3">
                    {s.status === "ok" ? <Badge variant="outline">OK</Badge> :
                     s.status === "low" ? <Badge className="bg-[oklch(0.78_0.15_75)] text-[oklch(0.2_0.05_75)]"><AlertCircle className="mr-1 h-3 w-3" />Low</Badge> :
                     <Badge variant="destructive"><AlertCircle className="mr-1 h-3 w-3" />Expiring</Badge>}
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

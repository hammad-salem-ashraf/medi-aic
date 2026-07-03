import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/page-header";
import { labOrders } from "@/lib/mock-data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/laboratory")({
  head: () => ({ meta: [{ title: "Laboratory — MediTrust" }] }),
  component: LabPage,
});

function LabPage() {
  return (
    <div>
      <PageHeader title="Laboratory" description="Sample tracking and results" />
      <div className="card-elevated overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-xs uppercase text-muted-foreground">
            <tr>
              <th className="px-4 py-3 text-left">Patient</th>
              <th className="px-4 py-3 text-left">Test</th>
              <th className="px-4 py-3 text-left">Priority</th>
              <th className="px-4 py-3 text-left">Ordered by</th>
              <th className="px-4 py-3 text-left">Status</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {labOrders.map(l => (
              <tr key={l.id} className="hover:bg-muted/40">
                <td className="px-4 py-3 font-medium">{l.patientName}</td>
                <td className="px-4 py-3">{l.test}</td>
                <td className="px-4 py-3">
                  <Badge variant={l.priority === "stat" ? "destructive" : l.priority === "urgent" ? "secondary" : "outline"} className="uppercase text-[10px]">
                    {l.priority}
                  </Badge>
                </td>
                <td className="px-4 py-3 text-xs text-muted-foreground">{l.orderedBy}</td>
                <td className="px-4 py-3"><Badge variant="secondary">{l.status}</Badge></td>
                <td className="px-4 py-3 text-right">
                  <Button size="sm" variant={l.status === "resulted" ? "outline" : "default"} className="h-7 text-xs">
                    {l.status === "resulted" ? "Report" : "Advance"}
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

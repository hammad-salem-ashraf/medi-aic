import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useSuspenseQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { labOrdersQuery } from "@/lib/queries";
import { updateLabOrderStatus } from "@/lib/api.functions";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/laboratory")({
  head: () => ({ meta: [{ title: "Laboratory — MediTrust" }] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(labOrdersQuery),
  component: LabPage,
});

const flow: Record<string, string | null> = {
  ordered: "collected",
  collected: "processing",
  processing: "resulted",
  resulted: null,
};

function LabPage() {
  const { data: labs } = useSuspenseQuery(labOrdersQuery);
  const qc = useQueryClient();
  const update = useServerFn(updateLabOrderStatus);
  const mut = useMutation({
    mutationFn: update,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["lab_orders"] }); toast.success("Updated"); },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <div>
      <PageHeader title="Laboratory" description={`${labs.filter(l => l.status !== "resulted").length} in progress · ${labs.length} total`} />
      <div className="card-elevated overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-xs uppercase text-muted-foreground">
            <tr>
              <th className="px-4 py-3 text-left">Patient</th>
              <th className="px-4 py-3 text-left">Test</th>
              <th className="px-4 py-3 text-left">Priority</th>
              <th className="px-4 py-3 text-left">Ordered by</th>
              <th className="px-4 py-3 text-left">Status</th>
              <th className="px-4 py-3 text-left">Result</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {labs.length === 0 && <tr><td colSpan={7} className="p-8 text-center text-sm text-muted-foreground">No lab orders</td></tr>}
            {labs.map((l) => {
              const next = flow[l.status];
              return (
                <tr key={l.id} className="hover:bg-muted/40">
                  <td className="px-4 py-3 font-medium">{l.patient?.name ?? "—"}</td>
                  <td className="px-4 py-3">{l.test}</td>
                  <td className="px-4 py-3">
                    <Badge variant={l.priority === "stat" ? "destructive" : l.priority === "urgent" ? "secondary" : "outline"} className="uppercase text-[10px]">
                      {l.priority}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{l.ordered_by ?? "—"}</td>
                  <td className="px-4 py-3"><Badge variant="secondary">{l.status}</Badge></td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{l.result ?? "—"}</td>
                  <td className="px-4 py-3 text-right">
                    {next && <Button size="sm" className="h-7 text-xs" disabled={mut.isPending} onClick={() => mut.mutate({ data: { id: l.id, status: next } })}>
                      Advance
                    </Button>}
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

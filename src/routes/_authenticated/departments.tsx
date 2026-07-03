import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/page-header";
import { departments } from "@/lib/mock-data";

export const Route = createFileRoute("/_authenticated/departments")({
  head: () => ({ meta: [{ title: "Departments — MediTrust" }] }),
  component: DepartmentsPage,
});

function DepartmentsPage() {
  return (
    <div>
      <PageHeader title="Departments" description="Live capacity and utilization" />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {departments.map(d => {
          const filled = Math.round((d.beds * d.occupancy) / 100);
          return (
            <div key={d.name} className="card-elevated p-5">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-base font-semibold">{d.name}</h3>
                  <p className="text-xs text-muted-foreground">{filled} of {d.beds} beds occupied</p>
                </div>
                <div className="text-3xl font-semibold tabular-nums">{d.occupancy}%</div>
              </div>
              <div className="mt-4 h-2 overflow-hidden rounded-full bg-muted">
                <div
                  className={`h-full ${d.occupancy > 85 ? "bg-destructive" : d.occupancy > 70 ? "bg-[oklch(0.78_0.15_75)]" : "bg-primary"}`}
                  style={{ width: `${d.occupancy}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHeader } from "@/components/page-header";
import { KpiCard } from "@/components/kpi-card";
import { useRole } from "@/lib/role-context";
import { ROLES } from "@/lib/roles";
import { appointments, departments, kpisFor, labOrders, prescriptions, patients } from "@/lib/mock-data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowUpRight, Activity, TrendingUp } from "lucide-react";

export const Route = createFileRoute("/_authenticated/")({
  component: Overview,
});

function Overview() {
  const { role } = useRole();
  const roleLabel = ROLES.find((r) => r.id === role)!.label;
  const kpis = kpisFor(role);

  return (
    <div>
      <PageHeader
        title={`Good morning, Dr. Idris`}
        description={`${roleLabel} · Riverside General Hospital · Shift 08:00–16:00`}
        actions={
          <>
            <Button variant="outline" size="sm">Export report</Button>
            <Button size="sm">New patient</Button>
          </>
        }
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {kpis.map((k) => <KpiCard key={k.label} {...k} />)}
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <section className="card-elevated lg:col-span-2">
          <div className="flex items-center justify-between border-b border-border px-5 py-3">
            <div>
              <h2 className="text-sm font-semibold">Today's schedule</h2>
              <p className="text-xs text-muted-foreground">{appointments.length} appointments</p>
            </div>
            <Link to="/appointments" className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline">
              View all <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>
          <ul className="divide-y divide-border">
            {appointments.slice(0, 6).map((a) => (
              <li key={a.id} className="flex items-center justify-between gap-3 px-5 py-3">
                <div className="flex items-center gap-3">
                  <div className="w-16 text-xs font-semibold tabular-nums text-muted-foreground">
                    {new Date(a.time).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </div>
                  <div>
                    <div className="text-sm font-medium">{a.patientName}</div>
                    <div className="text-xs text-muted-foreground">{a.department} · {a.reason}</div>
                  </div>
                </div>
                <StatusPill status={a.status} />
              </li>
            ))}
          </ul>
        </section>

        <section className="card-elevated">
          <div className="border-b border-border px-5 py-3">
            <h2 className="text-sm font-semibold">Bed occupancy</h2>
            <p className="text-xs text-muted-foreground">Live across departments</p>
          </div>
          <ul className="space-y-3 p-5">
            {departments.map((d) => (
              <li key={d.name}>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="font-medium">{d.name}</span>
                  <span className="tabular-nums text-muted-foreground">{d.occupancy}% · {d.beds} beds</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                  <div
                    className={`h-full rounded-full ${d.occupancy > 85 ? "bg-destructive" : d.occupancy > 70 ? "bg-[oklch(0.78_0.15_75)]" : "bg-primary"}`}
                    style={{ width: `${d.occupancy}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <MiniList
          title="Pharmacy queue"
          subtitle={`${prescriptions.filter(p => p.status !== "dispensed").length} pending`}
          items={prescriptions.slice(0, 4).map(p => ({ id: p.id, primary: p.patientName, secondary: `${p.drug} · ${p.dose} ${p.frequency}`, tag: p.status }))}
          href="/pharmacy"
        />
        <MiniList
          title="Lab orders"
          subtitle={`${labOrders.filter(l => l.status !== "resulted").length} in progress`}
          items={labOrders.slice(0, 4).map(l => ({ id: l.id, primary: l.patientName, secondary: `${l.test} · ${l.priority}`, tag: l.status }))}
          href="/laboratory"
        />
        <div className="card-elevated p-5">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <Activity className="h-4 w-4 text-primary" /> AI insights
          </div>
          <p className="mt-1 text-xs text-muted-foreground">Predictive signals from your operations</p>
          <ul className="mt-4 space-y-3 text-sm">
            <li className="flex gap-3">
              <TrendingUp className="mt-0.5 h-4 w-4 shrink-0 text-[oklch(0.78_0.15_75)]" />
              <div>
                <div className="font-medium">ICU occupancy trending to 95% by 18:00</div>
                <div className="text-xs text-muted-foreground">Consider early discharge review for 3 stable patients.</div>
              </div>
            </li>
            <li className="flex gap-3">
              <TrendingUp className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
              <div>
                <div className="font-medium">Readmission risk high: {patients[1].name}</div>
                <div className="text-xs text-muted-foreground">CKD + HbA1c pending — schedule follow-up in 7 days.</div>
              </div>
            </li>
            <li className="flex gap-3">
              <TrendingUp className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <div>
                <div className="font-medium">Insulin Glargine stock low</div>
                <div className="text-xs text-muted-foreground">Forecast depletion in 5 days — auto-PO drafted.</div>
              </div>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}

function MiniList({
  title, subtitle, items, href,
}: { title: string; subtitle: string; href: string; items: { id: string; primary: string; secondary: string; tag: string }[] }) {
  return (
    <section className="card-elevated">
      <div className="flex items-center justify-between border-b border-border px-5 py-3">
        <div>
          <h2 className="text-sm font-semibold">{title}</h2>
          <p className="text-xs text-muted-foreground">{subtitle}</p>
        </div>
        <Link to={href} className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline">
          Open <ArrowUpRight className="h-3 w-3" />
        </Link>
      </div>
      <ul className="divide-y divide-border">
        {items.map((i) => (
          <li key={i.id} className="flex items-center justify-between gap-3 px-5 py-3">
            <div className="min-w-0">
              <div className="truncate text-sm font-medium">{i.primary}</div>
              <div className="truncate text-xs text-muted-foreground">{i.secondary}</div>
            </div>
            <Badge variant="secondary" className="shrink-0 text-[10px] uppercase">{i.tag}</Badge>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function StatusPill({ status }: { status: string }) {
  const map: Record<string, string> = {
    scheduled: "bg-muted text-muted-foreground",
    "checked-in": "bg-primary/15 text-primary",
    "in-consult": "bg-[oklch(0.78_0.15_75)]/20 text-[oklch(0.45_0.12_75)] dark:text-[oklch(0.85_0.15_75)]",
    completed: "bg-[oklch(0.68_0.14_155)]/15 text-[oklch(0.45_0.13_155)] dark:text-[oklch(0.8_0.15_155)]",
    cancelled: "bg-destructive/10 text-destructive",
  };
  const cls = map[status] ?? "bg-muted text-muted-foreground";
  return <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${cls}`}>{status}</span>;
}

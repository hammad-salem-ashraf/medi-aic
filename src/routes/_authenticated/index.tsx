import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHeader } from "@/components/page-header";
import { KpiCard } from "@/components/kpi-card";
import { StatusPill } from "@/components/status-pill";
import { useRole } from "@/lib/role-context";
import { ROLES } from "@/lib/roles";
import { departments, kpisFor } from "@/lib/mock-data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowUpRight, Activity, TrendingUp } from "lucide-react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { appointmentsQuery, prescriptionsQuery, labOrdersQuery, patientsQuery, meQuery } from "@/lib/queries";

export const Route = createFileRoute("/_authenticated/")({
  loader: ({ context }) => Promise.all([
    context.queryClient.ensureQueryData(appointmentsQuery),
    context.queryClient.ensureQueryData(prescriptionsQuery),
    context.queryClient.ensureQueryData(labOrdersQuery),
    context.queryClient.ensureQueryData(patientsQuery),
    context.queryClient.ensureQueryData(meQuery),
  ]),
  component: Overview,
});

function Overview() {
  const { role } = useRole();
  const roleLabel = ROLES.find((r) => r.id === role)!.label;
  const kpis = kpisFor(role);
  const { data: appointments } = useSuspenseQuery(appointmentsQuery);
  const { data: prescriptions } = useSuspenseQuery(prescriptionsQuery);
  const { data: labs } = useSuspenseQuery(labOrdersQuery);
  const { data: me } = useSuspenseQuery(meQuery);

  const today = new Date().toDateString();
  const todaysAppts = appointments.filter((a) => new Date(a.scheduled_at).toDateString() === today);
  const greeting = me?.profile?.full_name ?? "there";

  return (
    <div>
      <PageHeader
        title={`Good day, ${greeting}`}
        description={`${roleLabel} · Riverside General Hospital`}
        actions={
          <>
            <Button variant="outline" size="sm">Export report</Button>
            <Link to="/patients"><Button size="sm">New patient</Button></Link>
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
              <p className="text-xs text-muted-foreground">{todaysAppts.length} appointments</p>
            </div>
            <Link to="/appointments" className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline">
              View all <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>
          <ul className="divide-y divide-border">
            {todaysAppts.length === 0 && <li className="p-6 text-center text-sm text-muted-foreground">Nothing scheduled today</li>}
            {todaysAppts.slice(0, 6).map((a) => (
              <li key={a.id} className="flex items-center justify-between gap-3 px-5 py-3">
                <div className="flex items-center gap-3">
                  <div className="w-16 text-xs font-semibold tabular-nums text-muted-foreground">
                    {new Date(a.scheduled_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </div>
                  <div>
                    <div className="text-sm font-medium">{a.patient?.name ?? "—"}</div>
                    <div className="text-xs text-muted-foreground">{a.department ?? "—"} · {a.reason ?? ""}</div>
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
                  <div className={`h-full rounded-full ${d.occupancy > 85 ? "bg-destructive" : d.occupancy > 70 ? "bg-[oklch(0.78_0.15_75)]" : "bg-primary"}`}
                    style={{ width: `${d.occupancy}%` }} />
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
          items={prescriptions.slice(0, 4).map((p) => ({ id: p.id, primary: p.patient?.name ?? "—", secondary: `${p.drug} · ${p.dose} ${p.frequency}`, tag: p.status }))}
          href="/pharmacy"
        />
        <MiniList
          title="Lab orders"
          subtitle={`${labs.filter(l => l.status !== "resulted").length} in progress`}
          items={labs.slice(0, 4).map((l) => ({ id: l.id, primary: l.patient?.name ?? "—", secondary: `${l.test} · ${l.priority}`, tag: l.status }))}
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
              <TrendingUp className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <div>
                <div className="font-medium">Low-stock alerts detected</div>
                <div className="text-xs text-muted-foreground">Auto-PO drafted for items below reorder threshold.</div>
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
        {items.length === 0 && <li className="p-4 text-center text-xs text-muted-foreground">Nothing here yet</li>}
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

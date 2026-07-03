import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHeader } from "@/components/page-header";
import { patients } from "@/lib/mock-data";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";
import { UserPlus } from "lucide-react";

export const Route = createFileRoute("/_authenticated/patients")({
  head: () => ({ meta: [{ title: "Patients — MediTrust" }, { name: "description", content: "Patient registry, search, and records." }] }),
  component: PatientsPage,
});

function PatientsPage() {
  const [q, setQ] = useState("");
  const filtered = patients.filter(p =>
    [p.name, p.mrn, p.phone].some(s => s.toLowerCase().includes(q.toLowerCase())),
  );
  return (
    <div>
      <PageHeader
        title="Patients"
        description={`${patients.length} registered · ${patients.filter(p => p.status === "admitted").length} admitted`}
        actions={<Button size="sm"><UserPlus className="mr-1.5 h-4 w-4" /> Register patient</Button>}
      />
      <div className="mb-4 flex gap-2">
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, MRN, phone…" className="max-w-md" />
      </div>
      <div className="card-elevated overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              <th className="px-4 py-3 text-left font-medium">MRN</th>
              <th className="px-4 py-3 text-left font-medium">Patient</th>
              <th className="px-4 py-3 text-left font-medium">Age/Sex</th>
              <th className="px-4 py-3 text-left font-medium">Blood</th>
              <th className="px-4 py-3 text-left font-medium">Conditions</th>
              <th className="px-4 py-3 text-left font-medium">Insurance</th>
              <th className="px-4 py-3 text-left font-medium">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filtered.map(p => (
              <tr key={p.id} className="hover:bg-muted/40">
                <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{p.mrn}</td>
                <td className="px-4 py-3">
                  <Link to="/patients/$id" params={{ id: p.id }} className="font-medium text-foreground hover:text-primary">
                    {p.name}
                  </Link>
                  <div className="text-xs text-muted-foreground">{p.phone}</div>
                </td>
                <td className="px-4 py-3">{p.age} · {p.gender}</td>
                <td className="px-4 py-3"><Badge variant="outline">{p.bloodType}</Badge></td>
                <td className="px-4 py-3">
                  {p.conditions.length
                    ? <div className="flex flex-wrap gap-1">{p.conditions.map(c => <Badge key={c} variant="secondary" className="text-[10px]">{c}</Badge>)}</div>
                    : <span className="text-xs text-muted-foreground">—</span>}
                </td>
                <td className="px-4 py-3 text-xs text-muted-foreground">{p.insurer ?? "Self-pay"}</td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${
                    p.status === "admitted" ? "bg-[oklch(0.78_0.15_75)]/20 text-[oklch(0.45_0.12_75)] dark:text-[oklch(0.85_0.15_75)]" :
                    p.status === "discharged" ? "bg-muted text-muted-foreground" :
                    "bg-primary/15 text-primary"
                  }`}>{p.status}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

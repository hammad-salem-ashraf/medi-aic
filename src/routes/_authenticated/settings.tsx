import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/page-header";
import { ROLES } from "@/lib/roles";
import { useRole } from "@/lib/role-context";
import { Check, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { seedDemoData } from "@/lib/api.functions";
import { meQuery } from "@/lib/queries";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/settings")({
  head: () => ({ meta: [{ title: "Settings — MediTrust" }] }),
  component: SettingsPage,
});

function SettingsPage() {
  const { role, setRole } = useRole();
  const { data: me } = useQuery(meQuery);
  const qc = useQueryClient();
  const seed = useServerFn(seedDemoData);
  const mut = useMutation({
    mutationFn: seed,
    onSuccess: (r) => { qc.invalidateQueries(); toast.success(r.seeded ? "Demo data seeded & staff roles granted" : "Staff roles granted (data already present)"); },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <div className="space-y-6">
      <PageHeader title="Settings" description="Your account, roles, and demo tools" />

      <div className="card-elevated max-w-2xl p-6">
        <h2 className="text-sm font-semibold">Account</h2>
        <p className="mt-1 text-xs text-muted-foreground">Signed in as <span className="font-mono">{me?.profile?.full_name ?? me?.userId}</span></p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {(me?.roles ?? []).length === 0 && <span className="text-xs text-muted-foreground">No roles yet</span>}
          {(me?.roles ?? []).map((r) => <Badge key={r} variant="secondary" className="capitalize">{r}</Badge>)}
        </div>
      </div>

      <div className="card-elevated max-w-2xl p-6">
        <h2 className="text-sm font-semibold flex items-center gap-2"><Sparkles className="h-4 w-4 text-primary" /> Demo workspace</h2>
        <p className="mt-1 text-xs text-muted-foreground">
          Grant yourself all staff roles and load sample patients, appointments, medications,
          prescriptions, and lab orders so every module is populated.
        </p>
        <Button className="mt-4" onClick={() => mut.mutate({})} disabled={mut.isPending}>
          {mut.isPending ? "Seeding…" : "Seed demo data & grant staff roles"}
        </Button>
      </div>

      <div className="card-elevated max-w-2xl p-6">
        <h2 className="text-sm font-semibold">Role view</h2>
        <p className="mt-1 text-xs text-muted-foreground">
          Preview the sidebar and dashboard from any role. Actual permissions are enforced server-side by your granted roles above.
        </p>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {ROLES.map((r) => (
            <button key={r.id} onClick={() => setRole(r.id)}
              className={`flex items-start gap-3 rounded-lg border p-3 text-left transition ${role === r.id ? "border-primary bg-primary/5" : "border-border hover:bg-muted/50"}`}>
              <div className={`mt-0.5 flex h-5 w-5 items-center justify-center rounded-full border ${role === r.id ? "border-primary bg-primary text-primary-foreground" : "border-border"}`}>
                {role === r.id && <Check className="h-3 w-3" />}
              </div>
              <div>
                <div className="text-sm font-medium">{r.label}</div>
                <div className="text-xs text-muted-foreground">{r.description}</div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

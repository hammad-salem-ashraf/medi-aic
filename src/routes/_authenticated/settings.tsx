import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/page-header";
import { ROLES } from "@/lib/roles";
import { useRole } from "@/lib/role-context";
import { Check } from "lucide-react";

export const Route = createFileRoute("/_authenticated/settings")({
  head: () => ({ meta: [{ title: "Settings — MediTrust" }] }),
  component: SettingsPage,
});

function SettingsPage() {
  const { role, setRole } = useRole();
  return (
    <div>
      <PageHeader title="Settings" description="Preview the platform from any role" />
      <div className="card-elevated max-w-2xl p-6">
        <h2 className="text-sm font-semibold">Role preview</h2>
        <p className="mt-1 text-xs text-muted-foreground">
          Demo mode — switch roles to see the tailored sidebar, dashboard, and permissions.
          Wire up Lovable Cloud to enable real authentication and per-user roles.
        </p>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {ROLES.map(r => (
            <button
              key={r.id}
              onClick={() => setRole(r.id)}
              className={`flex items-start gap-3 rounded-lg border p-3 text-left transition ${
                role === r.id ? "border-primary bg-primary/5" : "border-border hover:bg-muted/50"
              }`}
            >
              <div className={`mt-0.5 flex h-5 w-5 items-center justify-center rounded-full border ${
                role === r.id ? "border-primary bg-primary text-primary-foreground" : "border-border"
              }`}>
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

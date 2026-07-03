import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/page-header";
import { staff } from "@/lib/mock-data";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/staff")({
  head: () => ({ meta: [{ title: "Staff — MediTrust" }] }),
  component: StaffPage,
});

function StaffPage() {
  return (
    <div>
      <PageHeader
        title="Staff"
        description={`${staff.length} employees · ${staff.filter(s => s.status === "on-duty").length} on duty`}
        actions={<Button size="sm">Add employee</Button>}
      />
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {staff.map(s => (
          <div key={s.id} className="card-elevated flex items-start gap-3 p-4">
            <Avatar className="h-11 w-11">
              <AvatarFallback className="bg-primary/15 text-sm text-primary">
                {s.name.split(" ").map(n => n[0]).slice(0, 2).join("")}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold">{s.name}</div>
                  <div className="text-xs text-muted-foreground">{s.role}</div>
                </div>
                <Badge variant={s.status === "on-duty" ? "default" : s.status === "leave" ? "destructive" : "secondary"} className="text-[10px]">
                  {s.status}
                </Badge>
              </div>
              <div className="mt-2 text-xs text-muted-foreground">{s.department} · {s.shift} shift</div>
              <div className="mt-1 truncate text-xs text-muted-foreground">{s.email}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

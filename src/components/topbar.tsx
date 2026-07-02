import { SidebarTrigger } from "@/components/ui/sidebar";
import { Bell, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useRole } from "@/lib/role-context";
import { ROLES } from "@/lib/roles";
import { Badge } from "@/components/ui/badge";

export function Topbar() {
  const { role, setRole } = useRole();
  const current = ROLES.find((r) => r.id === role)!;

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-border bg-background/80 px-4 backdrop-blur">
      <SidebarTrigger className="text-muted-foreground" />
      <div className="relative hidden max-w-md flex-1 md:block">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input placeholder="Search patients, MRN, orders…" className="h-9 pl-9" />
      </div>
      <div className="ml-auto flex items-center gap-2">
        <button className="relative rounded-md p-2 text-muted-foreground hover:bg-muted hover:text-foreground">
          <Bell className="h-4 w-4" />
          <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-destructive" />
        </button>
        <DropdownMenu>
          <DropdownMenuTrigger className="flex items-center gap-2 rounded-md px-2 py-1.5 hover:bg-muted">
            <Avatar className="h-7 w-7">
              <AvatarFallback className="bg-primary/15 text-xs text-primary">DI</AvatarFallback>
            </Avatar>
            <div className="hidden text-left md:block">
              <div className="text-xs font-semibold leading-tight">Dr. A. Idris</div>
              <div className="text-[10px] leading-tight text-muted-foreground">{current.label}</div>
            </div>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel className="flex items-center justify-between">
              Switch role
              <Badge variant="secondary" className="text-[10px]">demo</Badge>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            {ROLES.map((r) => (
              <DropdownMenuItem
                key={r.id}
                onClick={() => setRole(r.id)}
                className={role === r.id ? "bg-accent" : ""}
              >
                <div className="flex flex-col">
                  <span className="text-sm">{r.label}</span>
                  <span className="text-[11px] text-muted-foreground">{r.description}</span>
                </div>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}

import { Link, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard, Users, CalendarDays, Stethoscope, Pill, FlaskConical,
  UserCog, Building2, Settings, Activity, ScanLine, Droplet, Package,
} from "lucide-react";
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel,
  SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarFooter,
} from "@/components/ui/sidebar";
import { useRole } from "@/lib/role-context";
import type { Role } from "@/lib/roles";

type NavItem = { title: string; url: string; icon: React.ComponentType<{ className?: string }>; roles: Role[] };

const NAV: { section: string; items: NavItem[] }[] = [
  {
    section: "Clinical",
    items: [
      { title: "Overview", url: "/", icon: LayoutDashboard, roles: ["admin", "doctor", "receptionist", "patient", "pharmacist", "laboratory"] },
      { title: "Patients", url: "/patients", icon: Users, roles: ["admin", "doctor", "receptionist", "pharmacist", "laboratory"] },
      { title: "Appointments", url: "/appointments", icon: CalendarDays, roles: ["admin", "doctor", "receptionist", "patient"] },
      { title: "OPD Queue", url: "/opd", icon: Stethoscope, roles: ["admin", "doctor", "receptionist"] },
    ],
  },
  {
    section: "Services",
    items: [
      { title: "Pharmacy", url: "/pharmacy", icon: Pill, roles: ["admin", "doctor", "pharmacist"] },
      { title: "Laboratory", url: "/laboratory", icon: FlaskConical, roles: ["admin", "doctor", "laboratory"] },
      { title: "Radiology", url: "/radiology", icon: ScanLine, roles: ["admin", "doctor", "radiologist"] },
      { title: "Blood Bank", url: "/blood-bank", icon: Droplet, roles: ["admin", "doctor", "bloodbank"] },
    ],
  },
  {
    section: "Operations",
    items: [
      { title: "Inventory", url: "/inventory", icon: Package, roles: ["admin", "inventory", "pharmacist"] },
      { title: "Staff", url: "/staff", icon: UserCog, roles: ["admin"] },
      { title: "Departments", url: "/departments", icon: Building2, roles: ["admin"] },
    ],
  },
];

export function AppSidebar() {
  const { role } = useRole();
  const pathname = useRouterState({ select: (r) => r.location.pathname });
  const isActive = (url: string) => (url === "/" ? pathname === "/" : pathname.startsWith(url));

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="border-b border-sidebar-border">
        <div className="flex items-center gap-2.5 px-2 py-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
            <Activity className="h-5 w-5" />
          </div>
          <div className="flex flex-col leading-tight group-data-[collapsible=icon]:hidden">
            <span className="text-sm font-semibold text-sidebar-foreground">MediTrust</span>
            <span className="text-[11px] text-sidebar-foreground/60">Hospital OS</span>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent>
        {NAV.map((group) => {
          const items = group.items.filter((i) => i.roles.includes(role));
          if (!items.length) return null;
          return (
            <SidebarGroup key={group.section}>
              <SidebarGroupLabel className="text-sidebar-foreground/50">{group.section}</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {items.map((item) => (
                    <SidebarMenuItem key={item.url}>
                      <SidebarMenuButton asChild isActive={isActive(item.url)} tooltip={item.title}>
                        <Link to={item.url} className="flex items-center gap-2.5">
                          <item.icon className="h-4 w-4" />
                          <span>{item.title}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          );
        })}
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild tooltip="Settings">
              <Link to="/settings" className="flex items-center gap-2.5">
                <Settings className="h-4 w-4" />
                <span>Settings</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}

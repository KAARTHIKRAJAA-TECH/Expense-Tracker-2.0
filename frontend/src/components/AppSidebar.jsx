import { LayoutDashboard, Plus, FileText, ScanLine, LogOut, Moon, Sun, MessageSquare } from "lucide-react";
import { NavLink } from "@/components/NavLink";
import { useLocation } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import { Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarFooter, useSidebar, } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
const navItems = [
    { title: "Dashboard", url: "/", icon: LayoutDashboard },
    { title: "Add Expense", url: "/add", icon: Plus },
    { title: "Reports", url: "/reports", icon: FileText },
    { title: "OCR Scanner", url: "/scanner", icon: ScanLine },
    { title: "SMS Tracking", url: "/sms-tracking", icon: MessageSquare },
];
export function AppSidebar() {
    const { state } = useSidebar();
    const collapsed = state === "collapsed";
    const location = useLocation();
    const { signOut } = useAuth();
    const { theme, toggleTheme } = useTheme();
    return (<Sidebar collapsible="icon">
      <SidebarContent>
        <SidebarGroup>
          {!collapsed && (<SidebarGroupLabel className="text-sidebar-foreground/70 text-xs uppercase tracking-wider mb-2">
              Menu
            </SidebarGroupLabel>)}
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => (<SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink to={item.url} end={item.url === "/"} className="hover:bg-sidebar-accent/50 rounded-lg px-3 py-2.5 transition-colors" activeClassName="bg-sidebar-accent text-sidebar-accent-foreground font-semibold">
                      <item.icon className="h-5 w-5 mr-3 shrink-0"/>
                      {!collapsed && <span>{item.title}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="p-3 space-y-2">
        <Button variant="ghost" size={collapsed ? "icon" : "default"} className="w-full justify-start text-sidebar-foreground hover:bg-sidebar-accent/50" onClick={toggleTheme}>
          {theme === "dark" ? <Sun className="h-5 w-5 mr-3 shrink-0"/> : <Moon className="h-5 w-5 mr-3 shrink-0"/>}
          {!collapsed && (theme === "dark" ? "Light Mode" : "Dark Mode")}
        </Button>
        <Button variant="ghost" size={collapsed ? "icon" : "default"} className="w-full justify-start text-sidebar-foreground hover:bg-destructive/20 hover:text-destructive" onClick={signOut}>
          <LogOut className="h-5 w-5 mr-3 shrink-0"/>
          {!collapsed && "Sign Out"}
        </Button>
      </SidebarFooter>
    </Sidebar>);
}

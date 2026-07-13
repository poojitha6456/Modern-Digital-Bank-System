import { useAuth } from '@/hooks/useAuth';
import { NavLink } from '@/components/NavLink';
import { useLocation } from 'react-router-dom';
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupLabel,
  SidebarGroupContent, SidebarMenu, SidebarMenuItem, SidebarMenuButton, useSidebar,
} from '@/components/ui/sidebar';
import {
  LayoutDashboard, PlusCircle, ArrowDownCircle, ArrowUpCircle,
  Wallet, FileText, History, Send, Users, ClipboardCheck, BarChart3, User,
} from 'lucide-react';

const userItems = [
  { title: 'Dashboard', url: '/dashboard', icon: LayoutDashboard },
  { title: 'New Account', url: '/dashboard/new-account', icon: PlusCircle },
  { title: 'Deposit', url: '/dashboard/deposit', icon: ArrowDownCircle },
  { title: 'Withdraw', url: '/dashboard/withdraw', icon: ArrowUpCircle },
  { title: 'Balance', url: '/dashboard/balance', icon: Wallet },
  { title: 'Fund Transfer', url: '/dashboard/transfer', icon: Send },
  { title: 'Transactions', url: '/dashboard/transactions', icon: History },
  { title: 'Applications', url: '/dashboard/applications', icon: FileText },
  { title: 'Profile', url: '/dashboard/profile', icon: User },
];

const managerItems = [
  { title: 'Overview', url: '/manager', icon: LayoutDashboard },
  { title: 'Applications', url: '/manager/applications', icon: ClipboardCheck },
  { title: 'Users', url: '/manager/users', icon: Users },
  { title: 'Transactions', url: '/manager/transactions', icon: History },
  { title: 'Analytics', url: '/manager/analytics', icon: BarChart3 },
];

export default function AppSidebar() {
  const { role } = useAuth();
  const { state } = useSidebar();
  const collapsed = state === 'collapsed';
  const location = useLocation();
  const items = role === 'manager' ? managerItems : userItems;

  return (
    <Sidebar collapsible="icon" className="border-r-0">
      <SidebarContent className="banking-gradient">
        <div className="p-4 flex items-center gap-3">
          {!collapsed && <span className="text-lg font-bold text-primary-foreground">Menu</span>}
        </div>
        <SidebarGroup>
          <SidebarGroupLabel className="text-primary-foreground/60 uppercase text-xs tracking-wider">
            {!collapsed && 'Navigation'}
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map(item => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink to={item.url} end
                      className="text-primary-foreground/80 hover:bg-sidebar-accent hover:text-primary-foreground rounded-lg transition-all"
                      activeClassName="bg-sidebar-accent text-primary-foreground font-semibold">
                      <item.icon className="w-5 h-5 mr-3 shrink-0" />
                      {!collapsed && <span>{item.title}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}

import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Building2, LogOut, Bell } from 'lucide-react';
import { SidebarTrigger } from '@/components/ui/sidebar';

export default function AppHeader() {
  const { profile, signOut, role } = useAuth();

  return (
    <header className="h-14 border-b bg-card flex items-center justify-between px-4 shrink-0">
      <div className="flex items-center gap-2">
        <SidebarTrigger />
        <Building2 className="w-6 h-6 text-primary" />
        <span className="font-bold text-lg text-primary hidden sm:inline">SecureBank Digital</span>
      </div>
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="w-5 h-5" />
          <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-destructive rounded-full" />
        </Button>
        <div className="text-right hidden sm:block">
          <p className="text-sm font-medium">{profile?.full_name || 'User'}</p>
          <p className="text-xs text-muted-foreground capitalize">{role}</p>
        </div>
        <Button variant="outline" size="sm" onClick={signOut}>
          <LogOut className="w-4 h-4 mr-1" /> Logout
        </Button>
      </div>
    </header>
  );
}

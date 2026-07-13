import { Outlet } from 'react-router-dom';
import { SidebarProvider } from '@/components/ui/sidebar';
import AppSidebar from '@/components/banking/AppSidebar';
import AppHeader from '@/components/banking/AppHeader';
import AdsPanel from '@/components/banking/AdsPanel';

export default function DashboardLayout() {
  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <AppSidebar />
        <div className="flex-1 flex flex-col min-w-0">
          <AppHeader />
          <div className="flex-1 flex">
            <main className="flex-1 p-6 overflow-auto">
              <Outlet />
            </main>
            <AdsPanel />
          </div>
        </div>
      </div>
    </SidebarProvider>
  );
}

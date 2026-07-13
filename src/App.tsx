import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/hooks/useAuth";
import Auth from "./pages/Auth";
import DashboardLayout from "./components/banking/DashboardLayout";
import UserDashboard from "./pages/UserDashboard";
import NewAccount from "./pages/NewAccount";
import TransactionForm from "./pages/TransactionForm";
import BalancePage from "./pages/BalancePage";
import FundTransfer from "./pages/FundTransfer";
import TransactionHistory from "./pages/TransactionHistory";
import ApplicationsPage from "./pages/ApplicationsPage";
import ProfilePage from "./pages/ProfilePage";
import ManagerDashboard from "./pages/ManagerDashboard";
import ManagerApplications from "./pages/ManagerApplications";
import ManagerUsers from "./pages/ManagerUsers";
import ManagerTransactions from "./pages/ManagerTransactions";
import ManagerAnalytics from "./pages/ManagerAnalytics";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

function ProtectedRoute({ children, requiredRole }: { children: React.ReactNode; requiredRole?: string }) {
  const { user, role, loading } = useAuth();
  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" /></div>;
  if (!user) return <Navigate to="/auth" replace />;
  if (requiredRole && role !== requiredRole) return <Navigate to={role === 'manager' ? '/manager' : '/dashboard'} replace />;
  return <>{children}</>;
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/auth" element={<Auth />} />
            <Route path="/" element={<Navigate to="/auth" replace />} />

            {/* User routes */}
            <Route path="/dashboard" element={<ProtectedRoute requiredRole="user"><DashboardLayout /></ProtectedRoute>}>
              <Route index element={<UserDashboard />} />
              <Route path="new-account" element={<NewAccount />} />
              <Route path="deposit" element={<TransactionForm mode="deposit" />} />
              <Route path="withdraw" element={<TransactionForm mode="withdraw" />} />
              <Route path="balance" element={<BalancePage />} />
              <Route path="transfer" element={<FundTransfer />} />
              <Route path="transactions" element={<TransactionHistory />} />
              <Route path="applications" element={<ApplicationsPage />} />
              <Route path="profile" element={<ProfilePage />} />
            </Route>

            {/* Manager routes */}
            <Route path="/manager" element={<ProtectedRoute requiredRole="manager"><DashboardLayout /></ProtectedRoute>}>
              <Route index element={<ManagerDashboard />} />
              <Route path="applications" element={<ManagerApplications />} />
              <Route path="users" element={<ManagerUsers />} />
              <Route path="transactions" element={<ManagerTransactions />} />
              <Route path="analytics" element={<ManagerAnalytics />} />
            </Route>

            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;

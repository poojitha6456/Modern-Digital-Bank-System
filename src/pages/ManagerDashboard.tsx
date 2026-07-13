import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatCurrency } from '@/lib/validators';
import { Users, FileText, TrendingUp, Wallet } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';

export default function ManagerDashboard() {
  const [stats, setStats] = useState({ users: 0, accounts: 0, pendingApps: 0, totalBalance: 0 });
  const [txnData, setTxnData] = useState<any[]>([]);

  useEffect(() => {
    const load = async () => {
      const [{ count: userCount }, { count: acctCount }, { count: appCount }, { data: accts }, { data: txns }] = await Promise.all([
        supabase.from('profiles').select('*', { count: 'exact', head: true }),
        supabase.from('accounts').select('*', { count: 'exact', head: true }),
        supabase.from('applications').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
        supabase.from('accounts').select('balance'),
        supabase.from('transactions').select('*').order('created_at', { ascending: false }).limit(30),
      ]);
      const totalBalance = (accts || []).reduce((s, a) => s + Number(a.balance), 0);
      setStats({ users: userCount || 0, accounts: acctCount || 0, pendingApps: appCount || 0, totalBalance });

      const grouped: Record<string, number> = {};
      (txns || []).forEach(t => {
        const d = new Date(t.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
        grouped[d] = (grouped[d] || 0) + Number(t.amount);
      });
      setTxnData(Object.entries(grouped).map(([date, amount]) => ({ date, amount })).reverse());
    };
    load();
  }, []);

  const cards = [
    { title: 'Total Users', value: stats.users, icon: Users, color: 'text-primary' },
    { title: 'Total Accounts', value: stats.accounts, icon: Wallet, color: 'text-green-600' },
    { title: 'Pending Apps', value: stats.pendingApps, icon: FileText, color: 'text-amber-600' },
    { title: 'Total Balance', value: formatCurrency(stats.totalBalance), icon: TrendingUp, color: 'text-primary' },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Manager Dashboard</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map(c => (
          <Card key={c.title} className="card-hover">
            <CardContent className="p-5 flex items-center gap-4">
              <div className={`p-3 rounded-xl bg-primary/10 ${c.color}`}><c.icon className="w-6 h-6" /></div>
              <div>
                <p className="text-sm text-muted-foreground">{c.title}</p>
                <p className="text-xl font-bold">{c.value}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader><CardTitle>Transaction Volume</CardTitle></CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={txnData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" fontSize={12} />
              <YAxis fontSize={12} />
              <Tooltip formatter={(v: number) => formatCurrency(v)} />
              <Line type="monotone" dataKey="amount" stroke="hsl(211,84%,45%)" strokeWidth={2} dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}

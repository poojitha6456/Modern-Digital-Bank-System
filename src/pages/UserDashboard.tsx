import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatCurrency, formatDate } from '@/lib/validators';
import { Wallet, TrendingUp, ArrowDownCircle, ArrowUpCircle, CreditCard } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const COLORS = ['hsl(211,84%,45%)', 'hsl(142,76%,36%)', 'hsl(0,84%,60%)', 'hsl(38,92%,50%)'];

export default function UserDashboard() {
  const { user } = useAuth();
  const [accounts, setAccounts] = useState<any[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [stats, setStats] = useState({ totalBalance: 0, deposits: 0, withdrawals: 0, transfers: 0 });

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      const { data: accts } = await supabase.from('accounts').select('*').eq('user_id', user.id);
      const { data: txns } = await supabase.from('transactions').select('*').eq('user_id', user.id).order('created_at', { ascending: false }).limit(10);
      setAccounts(accts || []);
      setTransactions(txns || []);
      const totalBalance = (accts || []).reduce((s: number, a: any) => s + Number(a.balance), 0);
      const deposits = (txns || []).filter((t: any) => t.type === 'deposit').reduce((s: number, t: any) => s + Number(t.amount), 0);
      const withdrawals = (txns || []).filter((t: any) => t.type === 'withdrawal').reduce((s: number, t: any) => s + Number(t.amount), 0);
      const transfers = (txns || []).filter((t: any) => t.type === 'transfer_out').reduce((s: number, t: any) => s + Number(t.amount), 0);
      setStats({ totalBalance, deposits, withdrawals, transfers });
    };
    load();
  }, [user]);

  const summaryCards = [
    { title: 'Total Balance', value: formatCurrency(stats.totalBalance), icon: Wallet, color: 'text-primary' },
    { title: 'Deposits', value: formatCurrency(stats.deposits), icon: ArrowDownCircle, color: 'text-green-600' },
    { title: 'Withdrawals', value: formatCurrency(stats.withdrawals), icon: ArrowUpCircle, color: 'text-destructive' },
    { title: 'Accounts', value: accounts.length.toString(), icon: CreditCard, color: 'text-primary' },
  ];

  const chartData = transactions.slice(0, 7).reverse().map(t => ({
    date: new Date(t.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
    amount: Number(t.amount),
    type: t.type,
  }));

  const pieData = [
    { name: 'Deposits', value: stats.deposits || 1 },
    { name: 'Withdrawals', value: stats.withdrawals || 1 },
    { name: 'Transfers', value: stats.transfers || 1 },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Welcome back!</h1>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {summaryCards.map(c => (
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

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle className="text-lg">Recent Activity</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" fontSize={12} />
                <YAxis fontSize={12} />
                <Tooltip formatter={(v: number) => formatCurrency(v)} />
                <Bar dataKey="amount" fill="hsl(211,84%,45%)" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-lg">Transaction Distribution</CardTitle></CardHeader>
          <CardContent className="flex justify-center">
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name }) => name}>
                  {pieData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
                </Pie>
                <Tooltip formatter={(v: number) => formatCurrency(v)} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Recent Transactions */}
      <Card>
        <CardHeader><CardTitle className="text-lg">Recent Transactions</CardTitle></CardHeader>
        <CardContent>
          {transactions.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">No transactions yet. Make your first deposit!</p>
          ) : (
            <div className="space-y-3">
              {transactions.map(t => (
                <div key={t.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${t.type === 'deposit' || t.type === 'transfer_in' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                      {t.type === 'deposit' || t.type === 'transfer_in' ? <ArrowDownCircle className="w-4 h-4" /> : <ArrowUpCircle className="w-4 h-4" />}
                    </div>
                    <div>
                      <p className="text-sm font-medium capitalize">{t.type.replace('_', ' ')}</p>
                      <p className="text-xs text-muted-foreground">{formatDate(t.created_at)}</p>
                    </div>
                  </div>
                  <span className={`font-semibold ${t.type === 'deposit' || t.type === 'transfer_in' ? 'text-green-600' : 'text-destructive'}`}>
                    {t.type === 'deposit' || t.type === 'transfer_in' ? '+' : '-'}{formatCurrency(Number(t.amount))}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

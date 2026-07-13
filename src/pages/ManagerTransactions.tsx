import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { formatCurrency, formatDate } from '@/lib/validators';
import { ArrowDownCircle, ArrowUpCircle, Download } from 'lucide-react';

export default function ManagerTransactions() {
  const [txns, setTxns] = useState<any[]>([]);

  useEffect(() => {
    supabase.from('transactions').select('*').order('created_at', { ascending: false }).limit(100).then(({ data }) => setTxns(data || []));
  }, []);

  const exportCSV = () => {
    const headers = ['ID', 'Type', 'Amount', 'Balance After', 'Status', 'Date'];
    const rows = txns.map(t => [t.id, t.type, t.amount, t.balance_after, t.status, t.created_at]);
    const csv = [headers, ...rows].map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'transactions.csv'; a.click();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">All Transactions</h1>
        <Button variant="outline" size="sm" onClick={exportCSV}><Download className="w-4 h-4 mr-1" /> Export CSV</Button>
      </div>
      <Card>
        <CardContent className="p-0">
          {txns.map(t => (
            <div key={t.id} className="flex items-center justify-between p-4 border-b last:border-0 hover:bg-muted/50">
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
        </CardContent>
      </Card>
    </div>
  );
}

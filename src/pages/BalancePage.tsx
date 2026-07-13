import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatCurrency } from '@/lib/validators';
import { Wallet } from 'lucide-react';

export default function BalancePage() {
  const { user } = useAuth();
  const [accounts, setAccounts] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;
    supabase.from('accounts').select('*').eq('user_id', user.id).then(({ data }) => setAccounts(data || []));
  }, [user]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">My Accounts</h1>
      {accounts.length === 0 ? (
        <Card><CardContent className="p-8 text-center text-muted-foreground">No accounts found.</CardContent></Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {accounts.map(a => (
            <Card key={a.id} className="card-hover">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2">
                  <Wallet className="w-5 h-5 text-primary" />
                  {a.account_number}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">{formatCurrency(Number(a.balance))}</p>
                <div className="flex justify-between mt-2 text-sm text-muted-foreground">
                  <span className="capitalize">{a.account_type}</span>
                  <span className={`capitalize font-medium ${a.status === 'active' ? 'text-green-600' : 'text-destructive'}`}>{a.status}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

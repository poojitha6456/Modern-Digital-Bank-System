import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

type Props = { mode: 'deposit' | 'withdraw' };

export default function TransactionForm({ mode }: Props) {
  const { user } = useAuth();
  const [accounts, setAccounts] = useState<any[]>([]);
  const [accountId, setAccountId] = useState('');
  const [amount, setAmount] = useState('');
  const [desc, setDesc] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) return;
    supabase.from('accounts').select('*').eq('user_id', user.id).eq('status', 'active').then(({ data }) => {
      setAccounts(data || []);
      if (data && data.length > 0) setAccountId(data[0].id);
    });
  }, [user]);

  const handleSubmit = async () => {
    if (!user || !accountId) return;
    const amt = Number(amount);
    if (isNaN(amt) || amt <= 0) { toast.error('Enter a valid amount'); return; }

    const account = accounts.find(a => a.id === accountId);
    if (!account) return;

    if (mode === 'withdraw' && amt > Number(account.balance)) {
      toast.error('Insufficient balance'); return;
    }

    setLoading(true);
    try {
      const newBalance = mode === 'deposit' ? Number(account.balance) + amt : Number(account.balance) - amt;
      const { error: txError } = await supabase.from('transactions').insert({
        user_id: user.id, account_id: accountId, type: mode === 'deposit' ? 'deposit' : 'withdrawal',
        amount: amt, balance_after: newBalance, description: desc || `${mode} transaction`,
      });
      if (txError) throw txError;
      const { error: acctError } = await supabase.from('accounts').update({ balance: newBalance }).eq('id', accountId);
      if (acctError) throw acctError;
      setAccounts(prev => prev.map(a => a.id === accountId ? { ...a, balance: newBalance } : a));
      toast.success(`${mode === 'deposit' ? 'Deposited' : 'Withdrawn'} ₹${amt.toLocaleString()} successfully!`);
      setAmount(''); setDesc('');
    } catch (e: any) { toast.error(e.message); }
    finally { setLoading(false); }
  };

  return (
    <div className="max-w-lg mx-auto">
      <Card>
        <CardHeader><CardTitle className="capitalize">{mode} Money</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Select Account</Label>
            <Select value={accountId} onValueChange={setAccountId}>
              <SelectTrigger><SelectValue placeholder="Choose account" /></SelectTrigger>
              <SelectContent>
                {accounts.map(a => (
                  <SelectItem key={a.id} value={a.id}>{a.account_number} ({a.account_type}) - ₹{Number(a.balance).toLocaleString()}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Amount (₹)</Label>
            <Input type="number" value={amount} onChange={e => setAmount(e.target.value)} placeholder="Enter amount" />
          </div>
          <div>
            <Label>Description (optional)</Label>
            <Input value={desc} onChange={e => setDesc(e.target.value)} placeholder="Transaction note" />
          </div>
          <Button onClick={handleSubmit} disabled={loading || accounts.length === 0} className="w-full banking-gradient text-primary-foreground">
            {loading ? 'Processing...' : `${mode === 'deposit' ? 'Deposit' : 'Withdraw'} Money`}
          </Button>
          {accounts.length === 0 && <p className="text-sm text-muted-foreground text-center">No accounts found. Create one first.</p>}
        </CardContent>
      </Card>
    </div>
  );
}

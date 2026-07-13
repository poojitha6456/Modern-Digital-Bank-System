import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';

export default function FundTransfer() {
  const { user } = useAuth();
  const [accounts, setAccounts] = useState<any[]>([]);
  const [fromAccount, setFromAccount] = useState('');
  const [toAccount, setToAccount] = useState('');
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState('neft');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) return;
    supabase.from('accounts').select('*').eq('user_id', user.id).eq('status', 'active').then(({ data }) => {
      setAccounts(data || []);
      if (data?.length) setFromAccount(data[0].id);
    });
  }, [user]);

  const handleTransfer = async () => {
    if (!user || !fromAccount || !toAccount) { toast.error('Fill all fields'); return; }
    const amt = Number(amount);
    if (isNaN(amt) || amt <= 0) { toast.error('Enter valid amount'); return; }

    const src = accounts.find(a => a.id === fromAccount);
    if (!src || amt > Number(src.balance)) { toast.error('Insufficient balance'); return; }

    setLoading(true);
    try {
      const newBal = Number(src.balance) - amt;
      await supabase.from('transactions').insert({
        user_id: user.id, account_id: fromAccount, type: 'transfer_out',
        amount: amt, balance_after: newBal, description: `${method.toUpperCase()} transfer to ${toAccount}`, recipient_account: toAccount,
      });
      await supabase.from('accounts').update({ balance: newBal }).eq('id', fromAccount);
      setAccounts(prev => prev.map(a => a.id === fromAccount ? { ...a, balance: newBal } : a));
      toast.success(`₹${amt.toLocaleString()} transferred via ${method.toUpperCase()}!`);
      setAmount(''); setToAccount('');
    } catch (e: any) { toast.error(e.message); }
    finally { setLoading(false); }
  };

  return (
    <div className="max-w-lg mx-auto">
      <Card>
        <CardHeader><CardTitle>Fund Transfer</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>From Account</Label>
            <Select value={fromAccount} onValueChange={setFromAccount}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {accounts.map(a => <SelectItem key={a.id} value={a.id}>{a.account_number} - ₹{Number(a.balance).toLocaleString()}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>To Account Number</Label>
            <Input value={toAccount} onChange={e => setToAccount(e.target.value)} placeholder="Recipient account number" />
          </div>
          <div>
            <Label>Amount (₹)</Label>
            <Input type="number" value={amount} onChange={e => setAmount(e.target.value)} placeholder="Enter amount" />
          </div>
          <div>
            <Label>Transfer Method</Label>
            <div className="flex gap-2 mt-1">
              {['neft', 'imps', 'rtgs'].map(m => (
                <button key={m} onClick={() => setMethod(m)}
                  className={`flex-1 py-2 rounded-lg text-sm font-medium uppercase border-2 transition-all ${method === m ? 'border-primary bg-primary/10 text-primary' : 'border-border hover:border-primary/50'}`}>
                  {m}
                </button>
              ))}
            </div>
          </div>
          <Button onClick={handleTransfer} disabled={loading} className="w-full banking-gradient text-primary-foreground">
            {loading ? 'Transferring...' : 'Transfer Now'}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

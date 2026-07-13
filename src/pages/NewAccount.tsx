import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { generateAccountNumber } from '@/lib/validators';

export default function NewAccount() {
  const { user } = useAuth();
  const [type, setType] = useState('savings');
  const [deposit, setDeposit] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCreate = async () => {
    if (!user) return;
    const amount = Number(deposit);
    if (isNaN(amount) || amount < 500) { toast.error('Minimum initial deposit is ₹500'); return; }
    setLoading(true);
    try {
      const accNum = generateAccountNumber();
      const { data: acct, error } = await supabase.from('accounts').insert({
        user_id: user.id, account_number: accNum, account_type: type, balance: amount,
      }).select().single();
      if (error) throw error;
      await supabase.from('transactions').insert({
        user_id: user.id, account_id: acct.id, type: 'deposit', amount, balance_after: amount, description: 'Initial deposit',
      });
      toast.success(`Account ${accNum} created successfully!`);
      setDeposit('');
    } catch (e: any) { toast.error(e.message); }
    finally { setLoading(false); }
  };

  return (
    <div className="max-w-lg mx-auto">
      <Card>
        <CardHeader><CardTitle>Open New Account</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Account Type</Label>
            <div className="flex gap-3 mt-1">
              {['savings', 'current', 'fd'].map(t => (
                <button key={t} onClick={() => setType(t)}
                  className={`flex-1 py-2.5 rounded-lg text-sm font-medium border-2 capitalize transition-all ${type === t ? 'border-primary bg-primary/10 text-primary' : 'border-border hover:border-primary/50'}`}>
                  {t === 'fd' ? 'Fixed Deposit' : t}
                </button>
              ))}
            </div>
          </div>
          <div>
            <Label>Initial Deposit (₹)</Label>
            <Input type="number" value={deposit} onChange={e => setDeposit(e.target.value)} placeholder="Minimum ₹500" />
          </div>
          <Button onClick={handleCreate} disabled={loading} className="w-full banking-gradient text-primary-foreground">
            {loading ? 'Creating...' : 'Open Account'}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

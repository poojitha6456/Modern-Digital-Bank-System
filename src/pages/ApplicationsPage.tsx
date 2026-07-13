import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { useEffect } from 'react';
import { formatDate } from '@/lib/validators';
import { Badge } from '@/components/ui/badge';

export default function ApplicationsPage() {
  const { user } = useAuth();
  const [apps, setApps] = useState<any[]>([]);
  const [type, setType] = useState('savings');
  const [details, setDetails] = useState('');
  const [loading, setLoading] = useState(false);

  const load = async () => {
    if (!user) return;
    const { data } = await supabase.from('applications').select('*').eq('user_id', user.id).order('created_at', { ascending: false });
    setApps(data || []);
  };

  useEffect(() => { load(); }, [user]);

  const handleApply = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const { error } = await supabase.from('applications').insert({
        user_id: user.id, type, details: { description: details },
      });
      if (error) throw error;
      toast.success('Application submitted!');
      setDetails('');
      load();
    } catch (e: any) { toast.error(e.message); }
    finally { setLoading(false); }
  };

  const statusColor = (s: string) => s === 'approved' ? 'bg-green-100 text-green-800' : s === 'rejected' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800';

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader><CardTitle>Submit Application</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Application Type</Label>
            <div className="grid grid-cols-3 gap-2 mt-1">
              {[['savings', 'Savings A/C'], ['current', 'Current A/C'], ['fd', 'Fixed Deposit'], ['loan_personal', 'Personal Loan'], ['loan_home', 'Home Loan'], ['loan_car', 'Car Loan']].map(([v, l]) => (
                <button key={v} onClick={() => setType(v)}
                  className={`py-2 rounded-lg text-xs font-medium border-2 transition-all ${type === v ? 'border-primary bg-primary/10 text-primary' : 'border-border hover:border-primary/50'}`}>
                  {l}
                </button>
              ))}
            </div>
          </div>
          <div>
            <Label>Additional Details</Label>
            <Input value={details} onChange={e => setDetails(e.target.value)} placeholder="Any additional information" />
          </div>
          <Button onClick={handleApply} disabled={loading} className="w-full banking-gradient text-primary-foreground">
            {loading ? 'Submitting...' : 'Submit Application'}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>My Applications</CardTitle></CardHeader>
        <CardContent>
          {apps.length === 0 ? (
            <p className="text-center text-muted-foreground py-4">No applications yet.</p>
          ) : apps.map(a => (
            <div key={a.id} className="flex items-center justify-between p-3 border-b last:border-0">
              <div>
                <p className="font-medium text-sm capitalize">{a.type.replace('_', ' ')}</p>
                <p className="text-xs text-muted-foreground">{formatDate(a.created_at)}</p>
              </div>
              <Badge className={statusColor(a.status)}>{a.status}</Badge>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

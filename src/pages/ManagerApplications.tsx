import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { formatDate } from '@/lib/validators';
import { Check, X, Download } from 'lucide-react';

export default function ManagerApplications() {
  const [apps, setApps] = useState<any[]>([]);

  const load = async () => {
    const { data } = await supabase.from('applications').select('*, profiles!applications_user_id_fkey(full_name, email)').order('created_at', { ascending: false });
    setApps(data || []);
  };

  useEffect(() => { load(); }, []);

  const updateStatus = async (id: string, status: string) => {
    const { error } = await supabase.from('applications').update({ status }).eq('id', id);
    if (error) { toast.error(error.message); return; }
    toast.success(`Application ${status}!`);
    load();
  };

  const exportCSV = () => {
    const headers = ['ID', 'Type', 'Status', 'User', 'Date'];
    const rows = apps.map(a => [a.id, a.type, a.status, (a as any).profiles?.full_name || '', a.created_at]);
    const csv = [headers, ...rows].map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'applications.csv'; a.click();
  };

  const statusColor = (s: string) => s === 'approved' ? 'bg-green-100 text-green-800' : s === 'rejected' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800';

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Applications</h1>
        <Button variant="outline" size="sm" onClick={exportCSV}><Download className="w-4 h-4 mr-1" /> Export CSV</Button>
      </div>
      <Card>
        <CardContent className="p-0">
          {apps.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">No applications.</p>
          ) : apps.map(a => (
            <div key={a.id} className="flex items-center justify-between p-4 border-b last:border-0 hover:bg-muted/50">
              <div>
                <p className="font-medium text-sm capitalize">{a.type.replace('_', ' ')}</p>
                <p className="text-xs text-muted-foreground">{(a as any).profiles?.full_name} • {(a as any).profiles?.email}</p>
                <p className="text-xs text-muted-foreground">{formatDate(a.created_at)}</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge className={statusColor(a.status)}>{a.status}</Badge>
                {a.status === 'pending' && (
                  <>
                    <Button size="sm" variant="outline" className="text-green-600 border-green-300 hover:bg-green-50" onClick={() => updateStatus(a.id, 'approved')}>
                      <Check className="w-4 h-4" />
                    </Button>
                    <Button size="sm" variant="outline" className="text-red-600 border-red-300 hover:bg-red-50" onClick={() => updateStatus(a.id, 'rejected')}>
                      <X className="w-4 h-4" />
                    </Button>
                  </>
                )}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

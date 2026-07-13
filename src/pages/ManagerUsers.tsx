import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { formatDate } from '@/lib/validators';

export default function ManagerUsers() {
  const [users, setUsers] = useState<any[]>([]);

  useEffect(() => {
    supabase.from('profiles').select('*').then(({ data }) => setUsers(data || []));
  }, []);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">All Users</h1>
      <Card>
        <CardContent className="p-0">
          {users.map(u => (
            <div key={u.id} className="flex items-center justify-between p-4 border-b last:border-0 hover:bg-muted/50">
              <div>
                <p className="font-medium text-sm">{u.full_name || 'Unknown'}</p>
                <p className="text-xs text-muted-foreground">{u.email}</p>
              </div>
              <p className="text-xs text-muted-foreground">{formatDate(u.created_at)}</p>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

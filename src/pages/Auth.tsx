import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { validateEmail, validatePhone, validateUsername, getPasswordStrength, strengthLabel, validatePassword } from '@/lib/validators';
import { Shield, Eye, EyeOff, Building2 } from 'lucide-react';

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const { user, role, loading: authLoading } = useAuth();

  // Redirect if already logged in
  useEffect(() => {
    if (!authLoading && user && role) {
      navigate(role === 'manager' ? '/manager' : '/dashboard', { replace: true });
    }
  }, [user, role, authLoading, navigate]);

  const [form, setForm] = useState({
    email: '', password: '', confirmPassword: '',
    fullName: '', phone: '', username: '', role: 'user' as 'user' | 'manager',
  });

  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const update = (field: string, value: string) => setForm(p => ({ ...p, [field]: value }));
  const touch = (field: string) => setTouched(p => ({ ...p, [field]: true }));

  const getErrors = (t: Record<string, boolean>) => {
    const e: Record<string, string> = {};
    if (t.email && !validateEmail(form.email)) e.email = 'Invalid email format';
    if (t.password && !validatePassword(form.password)) e.password = 'Need 8+ chars, upper, lower, number, special';
    if (!isLogin) {
      if (t.confirmPassword && form.password !== form.confirmPassword) e.confirmPassword = 'Passwords do not match';
      if (t.fullName && form.fullName.length < 2) e.fullName = 'Name required';
      if (t.phone && !validatePhone(form.phone)) e.phone = 'Must be 10 digits';
      if (t.username && !validateUsername(form.username)) e.username = 'No spaces, 3-20 chars';
    }
    return e;
  };

  const errors = getErrors(touched);
  const pwStrength = getPasswordStrength(form.password);
  const pwInfo = strengthLabel(pwStrength);

  const borderClass = (field: string) => {
    if (!touched[field]) return '';
    return errors[field] ? 'border-destructive ring-1 ring-destructive' : 'border-green-500 ring-1 ring-green-500';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // Touch all fields and check errors
    const allTouched: Record<string, boolean> = {};
    Object.keys(form).forEach(k => { allTouched[k] = true; });
    setTouched(allTouched);
    const errs = getErrors(allTouched);
    if (Object.keys(errs).length > 0) return;

    setLoading(true);
    try {
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({ email: form.email, password: form.password });
        if (error) throw error;
        toast.success('Logged in successfully!');
      } else {
        if (!validatePassword(form.password)) { toast.error('Password too weak'); setLoading(false); return; }
        if (form.password !== form.confirmPassword) { toast.error('Passwords do not match'); setLoading(false); return; }
        const { error } = await supabase.auth.signUp({
          email: form.email,
          password: form.password,
          options: {
            data: { full_name: form.fullName, role: form.role, phone: form.phone, username: form.username },
            emailRedirectTo: window.location.origin,
          },
        });
        if (error) throw error;
        toast.success('Account created! Logging you in...');
      }
    } catch (err: any) {
      toast.error(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 banking-gradient">
      <Card className="w-full max-w-md shadow-2xl border-0">
        <CardHeader className="text-center space-y-2">
          <div className="mx-auto w-16 h-16 banking-gradient rounded-2xl flex items-center justify-center mb-2">
            <Building2 className="w-8 h-8 text-primary-foreground" />
          </div>
          <CardTitle className="text-2xl font-bold">SecureBank Digital</CardTitle>
          <CardDescription>{isLogin ? 'Sign in to your account' : 'Create your banking account'}</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <>
                <div>
                  <Label>Full Name</Label>
                  <Input className={borderClass('fullName')} value={form.fullName}
                    onChange={e => update('fullName', e.target.value)} onBlur={() => touch('fullName')} placeholder="John Doe" />
                  {errors.fullName && <p className="text-xs text-destructive mt-1">{errors.fullName}</p>}
                </div>
                <div>
                  <Label>Username</Label>
                  <Input className={borderClass('username')} value={form.username}
                    onChange={e => update('username', e.target.value)} onBlur={() => touch('username')} placeholder="johndoe" />
                  {errors.username && <p className="text-xs text-destructive mt-1">{errors.username}</p>}
                </div>
                <div>
                  <Label>Phone Number</Label>
                  <Input className={borderClass('phone')} value={form.phone}
                    onChange={e => update('phone', e.target.value)} onBlur={() => touch('phone')} placeholder="9876543210" />
                  {errors.phone && <p className="text-xs text-destructive mt-1">{errors.phone}</p>}
                </div>
              </>
            )}
            <div>
              <Label>Email</Label>
              <Input type="email" className={borderClass('email')} value={form.email}
                onChange={e => update('email', e.target.value)} onBlur={() => touch('email')} placeholder="you@email.com" />
              {errors.email && <p className="text-xs text-destructive mt-1">{errors.email}</p>}
            </div>
            <div>
              <Label>Password</Label>
              <div className="relative">
                <Input type={showPassword ? 'text' : 'password'} className={`pr-10 ${borderClass('password')}`}
                  value={form.password} onChange={e => update('password', e.target.value)} onBlur={() => touch('password')} placeholder="••••••••" />
                <button type="button" className="absolute right-3 top-2.5 text-muted-foreground hover:text-foreground"
                  onClick={() => setShowPassword(!showPassword)}>
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {touched.password && form.password && (
                <div className="mt-2 space-y-1">
                  <div className="flex gap-1">
                    {[1,2,3,4,5].map(i => (
                      <div key={i} className={`h-1.5 flex-1 rounded-full ${i <= pwStrength ? pwInfo.color : 'bg-muted'}`} />
                    ))}
                  </div>
                  <p className="text-xs text-muted-foreground">{pwInfo.label}</p>
                </div>
              )}
              {errors.password && <p className="text-xs text-destructive mt-1">{errors.password}</p>}
            </div>
            {!isLogin && (
              <>
                <div>
                  <Label>Confirm Password</Label>
                  <Input type="password" className={borderClass('confirmPassword')} value={form.confirmPassword}
                    onChange={e => update('confirmPassword', e.target.value)} onBlur={() => touch('confirmPassword')} placeholder="••••••••" />
                  {errors.confirmPassword && <p className="text-xs text-destructive mt-1">{errors.confirmPassword}</p>}
                </div>
                <div>
                  <Label>Register as</Label>
                  <div className="flex gap-3 mt-1">
                    {(['user', 'manager'] as const).map(r => (
                      <button key={r} type="button"
                        className={`flex-1 py-2.5 rounded-lg text-sm font-medium border-2 transition-all ${form.role === r ? 'border-primary bg-primary/10 text-primary' : 'border-border hover:border-primary/50'}`}
                        onClick={() => update('role', r)}>
                        {r === 'user' ? '👤 User' : '👨‍💼 Manager'}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}
            <Button type="submit" className="w-full banking-gradient text-primary-foreground" disabled={loading}>
              <Shield className="w-4 h-4 mr-2" />
              {loading ? 'Processing...' : isLogin ? 'Sign In' : 'Create Account'}
            </Button>
          </form>
          <p className="text-center text-sm mt-4 text-muted-foreground">
            {isLogin ? "Don't have an account? " : 'Already have an account? '}
            <button className="text-primary font-medium hover:underline" onClick={() => { setIsLogin(!isLogin); setTouched({}); }}>
              {isLogin ? 'Register' : 'Sign In'}
            </button>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { CreditCard, Home, TrendingUp, Percent, Shield, Gift } from 'lucide-react';

const ads = [
  { title: 'Personal Loan', subtitle: 'Starting at 10.5% p.a.', desc: 'Quick approval, minimal docs. Apply now!', icon: TrendingUp, gradient: 'from-blue-500 to-blue-700' },
  { title: 'Home Loan', subtitle: 'Special Rate 8.5% p.a.', desc: 'Make your dream home a reality today.', icon: Home, gradient: 'from-emerald-500 to-emerald-700' },
  { title: 'Credit Card', subtitle: '5X Reward Points', desc: 'Premium cashback on every transaction.', icon: CreditCard, gradient: 'from-purple-500 to-purple-700' },
  { title: 'Fixed Deposit', subtitle: 'Up to 7.5% Returns', desc: 'Secure your savings with guaranteed returns.', icon: Percent, gradient: 'from-amber-500 to-amber-700' },
  { title: 'Insurance', subtitle: '₹1 Cr Cover @ ₹500/mo', desc: 'Protect your family with term life insurance.', icon: Shield, gradient: 'from-rose-500 to-rose-700' },
  { title: 'Refer & Earn', subtitle: 'Get ₹500 per referral', desc: 'Invite friends and earn rewards instantly!', icon: Gift, gradient: 'from-cyan-500 to-cyan-700' },
];

export default function AdsPanel() {
  const [current, setCurrent] = useState(0);
  const [fade, setFade] = useState(true);

  useEffect(() => {
    const timer = setInterval(() => {
      setFade(false);
      setTimeout(() => {
        setCurrent(c => (c + 1) % ads.length);
        setFade(true);
      }, 300);
    }, 12000);
    return () => clearInterval(timer);
  }, []);

  const ad = ads[current];
  const Icon = ad.icon;

  return (
    <div className="w-64 shrink-0 hidden lg:flex flex-col gap-4 p-4">
      <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Special Offers</h3>
      <Card className={`overflow-hidden transition-opacity duration-300 border-0 shadow-lg ${fade ? 'opacity-100' : 'opacity-0'}`}>
        <div className={`bg-gradient-to-br ${ad.gradient} p-6 text-center`}>
          <Icon className="w-10 h-10 mx-auto mb-3 text-primary-foreground" />
          <h4 className="text-lg font-bold text-primary-foreground">{ad.title}</h4>
          <p className="text-sm text-primary-foreground/80 font-medium mt-1">{ad.subtitle}</p>
        </div>
        <CardContent className="p-4">
          <p className="text-sm text-muted-foreground">{ad.desc}</p>
          <button className="w-full mt-3 text-sm font-medium text-primary hover:underline">Learn More →</button>
        </CardContent>
      </Card>
      <div className="flex justify-center gap-1.5">
        {ads.map((_, i) => (
          <button key={i} onClick={() => { setFade(false); setTimeout(() => { setCurrent(i); setFade(true); }, 200); }}
            className={`w-2 h-2 rounded-full transition-all ${i === current ? 'bg-primary w-4' : 'bg-muted-foreground/30'}`} />
        ))}
      </div>

      {/* Static quick links */}
      <Card className="p-4 space-y-3">
        <h4 className="text-sm font-semibold">Quick Links</h4>
        {['EMI Calculator', 'FD Rates', 'Customer Support'].map(link => (
          <p key={link} className="text-sm text-primary hover:underline cursor-pointer">{link}</p>
        ))}
      </Card>
    </div>
  );
}

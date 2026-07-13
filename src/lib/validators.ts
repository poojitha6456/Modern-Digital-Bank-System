export const validateEmail = (email: string) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

export const validatePhone = (phone: string) => /^\d{10}$/.test(phone);

export const validateUsername = (username: string) => /^\S{3,20}$/.test(username);

export const getPasswordStrength = (password: string) => {
  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[a-z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) score++;
  return score;
};

export const validatePassword = (password: string) => getPasswordStrength(password) >= 5;

export const strengthLabel = (score: number) => {
  if (score <= 1) return { label: 'Very Weak', color: 'bg-destructive' };
  if (score === 2) return { label: 'Weak', color: 'bg-destructive' };
  if (score === 3) return { label: 'Fair', color: 'bg-warning' };
  if (score === 4) return { label: 'Strong', color: 'bg-success' };
  return { label: 'Very Strong', color: 'bg-success' };
};

export const formatCurrency = (amount: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount);

export const formatDate = (date: string) =>
  new Date(date).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });

export const generateAccountNumber = () =>
  'SB' + Math.floor(1000000000 + Math.random() * 9000000000).toString();

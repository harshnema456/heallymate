'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { apiClient } from '@/lib/api/client';
import { tokenStore } from '@/auth/tokenStore';
import { useAuthStore } from '@/store/authStore';
import { Sparkles, Mail, Lock, User, AlertCircle, CheckCircle } from 'lucide-react';

const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Enter a valid email'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      'Password must contain uppercase, lowercase, and a number',
    ),
  acceptTerms: z.literal(true, { errorMap: () => ({ message: 'You must accept the terms' }) }),
});
type RegisterForm = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const router = useRouter();
  const { setUser } = useAuthStore();
  const [serverError, setServerError] = useState('');
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterForm) => {
    setIsLoading(true);
    setServerError('');
    try {
      await apiClient.post('/auth/register', {
        name: data.name,
        email: data.email,
        password: data.password,
        acceptTerms: data.acceptTerms,
      });
      
      // Auto-login locally
      const res = await apiClient.post('/auth/login', {
        email: data.email,
        password: data.password,
      });
      tokenStore.set(res.data.data.accessToken);
      const profile = await apiClient.get('/users/me');
      setUser(profile.data.data);
      
      router.push('/dashboard');
    } catch (err: unknown) {
      const error = err as { response?: { data?: { error?: { message?: string, code?: string, fields?: Record<string, string[]> } } } };
      const serverErrObj = error.response?.data?.error;
      
      if (serverErrObj?.code === 'VALIDATION_ERROR' && serverErrObj.fields) {
        const firstField = Object.keys(serverErrObj.fields)[0];
        setServerError(`${firstField}: ${serverErrObj.fields[firstField][0]}`);
      } else {
        setServerError(serverErrObj?.message ?? 'Registration failed. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-navy-deep flex items-center justify-center px-4 gradient-mesh">
        <div className="text-center animate-slide-up max-w-md">
          <div className="w-20 h-20 rounded-2xl bg-accent-green-muted flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-10 h-10 text-accent-green" />
          </div>
          <h2 className="text-3xl font-bold text-text-primary mb-3 tracking-tight">Check your inbox</h2>
          <p className="text-text-secondary mb-6">We've sent a verification email. Click the link to activate your account.</p>
          <Link href="/login" className="btn-primary inline-flex items-center gap-2">
            Back to login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-navy-deep flex items-center justify-center px-4 py-12 gradient-mesh">
      {/* Background orbs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-10 right-10 w-[350px] h-[350px] bg-accent-purple/[0.06] rounded-full blur-[100px]" />
        <div className="absolute bottom-10 left-10 w-[300px] h-[300px] bg-accent-blue/[0.05] rounded-full blur-[100px]" />
      </div>

      <div className="w-full max-w-md animate-slide-up relative z-10">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2.5 mb-6 group">
            <div className="w-11 h-11 rounded-xl gradient-blue flex items-center justify-center shadow-glow-blue group-hover:shadow-lg transition-shadow">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-xl text-text-primary">HealyMate</span>
          </Link>
          <h1 className="text-3xl font-bold text-text-primary mb-2 tracking-tight">Create your account</h1>
          <p className="text-text-secondary text-sm">Your wellness journey starts here</p>
        </div>

        <div className="glass-card p-7 sm:p-8">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-text-secondary mb-1.5">Full name</label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                <input id="name" type="text" {...register('name')}
                  className="input-field pl-10" placeholder="Alex Johnson" />
              </div>
              {errors.name && <p className="text-danger text-xs mt-1.5 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{errors.name.message}</p>}
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-text-secondary mb-1.5">Email address</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                <input id="email" type="email" {...register('email')}
                  className="input-field pl-10" placeholder="you@example.com" />
              </div>
              {errors.email && <p className="text-danger text-xs mt-1.5 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{errors.email.message}</p>}
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-text-secondary mb-1.5">Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                <input id="password" type="password" {...register('password')}
                  className="input-field pl-10" placeholder="At least 8 characters" />
              </div>
              {errors.password && <p className="text-danger text-xs mt-1.5 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{errors.password.message}</p>}
            </div>

            <div className="flex items-start gap-3">
              <input id="acceptTerms" type="checkbox" {...register('acceptTerms')}
                className="mt-0.5 w-4 h-4 accent-[var(--color-accent-blue)] cursor-pointer rounded" />
              <label htmlFor="acceptTerms" className="text-sm text-text-muted cursor-pointer leading-relaxed">
                I agree to the{' '}
                <Link href="/privacy-policy" className="text-accent-blue hover:text-accent-blue-light transition-colors">Privacy Policy</Link>
                {' '}and Terms of Service
              </label>
            </div>
            {errors.acceptTerms && <p className="text-danger text-xs flex items-center gap-1"><AlertCircle className="w-3 h-3" />{errors.acceptTerms.message}</p>}

            {serverError && (
              <div className="px-4 py-3 rounded-xl bg-danger-muted border border-danger/20 text-danger text-sm flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                {serverError}
              </div>
            )}

            <button type="submit" disabled={isLoading}
              className="w-full py-3.5 rounded-xl btn-primary text-sm disabled:opacity-60 disabled:cursor-not-allowed">
              {isLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Creating account…
                </span>
              ) : 'Create free account'}
            </button>
          </form>

          <p className="text-center text-sm text-text-muted mt-6">
            Already have an account?{' '}
            <Link href="/login" className="text-accent-blue font-medium hover:text-accent-blue-light transition-colors">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

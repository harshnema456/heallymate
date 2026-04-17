'use client';

import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useAuthStore } from '@/store/authStore';
import { apiClient } from '@/lib/api/client';
import { tokenStore } from '@/auth/tokenStore';
import { useRouter } from 'next/navigation';
import {
  User,
  Palette,
  Shield,
  CreditCard,
  Download,
  Trash2,
  CheckCircle,
  AlertTriangle,
  Moon,
  Sun,
  Crown,
  ArrowRight,
} from 'lucide-react';

export default function SettingsPage() {
  const { user, setUser, logout } = useAuthStore();
  const router = useRouter();
  const [deleteText, setDeleteText] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [saved, setSaved] = useState(false);

  const updateMutation = useMutation({
    mutationFn: (body: Record<string, unknown>) => apiClient.patch('/users/me', body),
    onSuccess: (res) => {
      setUser(res.data.data);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    },
  });

  const exportMutation = useMutation({
    mutationFn: () => apiClient.get('/users/me/export'),
    onSuccess: (res) => {
      const blob = new Blob([JSON.stringify(res.data.data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `healymate-export-${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => apiClient.delete('/users/me', { data: { confirmText: 'DELETE MY ACCOUNT' } }),
    onSuccess: () => {
      tokenStore.clear();
      logout();
      router.push('/');
    },
  });

  const toggleTheme = () => {
    const newTheme = user?.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.classList.toggle('dark', newTheme === 'dark');
    updateMutation.mutate({ theme: newTheme });
  };

  return (
    <div className="max-w-2xl mx-auto pb-20 lg:pb-0">
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-text-primary tracking-tight">Settings</h1>
        <p className="text-text-secondary text-sm mt-1">Manage your profile and preferences</p>
      </div>

      {saved && (
        <div className="mb-5 px-4 py-3 rounded-xl bg-accent-green-muted border border-accent-green/20 text-accent-green text-sm flex items-center gap-2 animate-slide-down">
          <CheckCircle className="w-4 h-4" /> Settings saved successfully
        </div>
      )}

      <div className="space-y-5">
        {/* Profile */}
        <section className="glass-card p-6">
          <div className="flex items-center gap-2 mb-5">
            <User className="w-4 h-4 text-accent-blue" />
            <h2 className="font-semibold text-sm text-text-primary">Profile</h2>
          </div>
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl gradient-purple flex items-center justify-center text-2xl font-bold text-white shadow-glow-purple">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="font-bold text-text-primary">{user?.name}</p>
              <p className="text-sm text-text-muted">{user?.email}</p>
              <span className="badge bg-accent-blue-muted text-accent-blue capitalize mt-1 inline-flex items-center gap-1">
                <Crown className="w-3 h-3" /> {user?.subscription} plan
              </span>
            </div>
          </div>
        </section>

        {/* Appearance */}
        <section className="glass-card p-6">
          <div className="flex items-center gap-2 mb-5">
            <Palette className="w-4 h-4 text-accent-purple" />
            <h2 className="font-semibold text-sm text-text-primary">Appearance</h2>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {user?.theme === 'dark' ? <Moon className="w-5 h-5 text-accent-blue" /> : <Sun className="w-5 h-5 text-accent-amber" />}
              <div>
                <p className="font-medium text-sm text-text-primary">Dark mode</p>
                <p className="text-xs text-text-muted">Currently: {user?.theme ?? 'dark'}</p>
              </div>
            </div>
            <button onClick={toggleTheme}
              className={`relative w-12 h-6 rounded-full transition-colors ${user?.theme === 'dark' ? 'gradient-blue' : 'bg-white/10'}`}>
              <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform shadow-sm ${user?.theme === 'dark' ? 'translate-x-7' : 'translate-x-1'}`} />
            </button>
          </div>
        </section>

        {/* Privacy & Data */}
        <section className="glass-card p-6">
          <div className="flex items-center gap-2 mb-5">
            <Shield className="w-4 h-4 text-accent-green" />
            <h2 className="font-semibold text-sm text-text-primary">Privacy & Data</h2>
          </div>
          <div className="space-y-3">
            <button onClick={() => exportMutation.mutate()} disabled={exportMutation.isPending}
              className="w-full px-4 py-3.5 rounded-xl glass text-sm font-medium text-left hover:bg-white/[0.04] transition-colors flex items-center justify-between group">
              <span className="flex items-center gap-2 text-text-secondary">
                <Download className="w-4 h-4 text-accent-green" /> Export my data (GDPR)
              </span>
              <span className="text-text-muted text-xs">{exportMutation.isPending ? 'Preparing…' : 'Download JSON'}</span>
            </button>
            <button onClick={() => setShowDeleteConfirm(!showDeleteConfirm)}
              className="w-full px-4 py-3.5 rounded-xl glass text-sm font-medium text-left hover:bg-danger-muted/50 transition-colors flex items-center justify-between border border-danger/10">
              <span className="flex items-center gap-2 text-danger">
                <Trash2 className="w-4 h-4" /> Delete my account
              </span>
              <span className="text-xs text-text-muted">30-day recovery window</span>
            </button>
            {showDeleteConfirm && (
              <div className="p-4 rounded-xl bg-danger-muted border border-danger/20 animate-slide-up">
                <div className="flex items-center gap-2 mb-3">
                  <AlertTriangle className="w-4 h-4 text-danger" />
                  <p className="text-sm font-medium text-danger">Type <strong>DELETE MY ACCOUNT</strong> to confirm:</p>
                </div>
                <input value={deleteText} onChange={e => setDeleteText(e.target.value)}
                  className="input-field border-danger/30 focus:border-danger mb-3"
                  placeholder="DELETE MY ACCOUNT" />
                <button onClick={() => deleteMutation.mutate()}
                  disabled={deleteText !== 'DELETE MY ACCOUNT' || deleteMutation.isPending}
                  className="w-full py-2.5 rounded-xl bg-danger text-white text-sm font-semibold disabled:opacity-50 hover:bg-red-600 transition-colors">
                  {deleteMutation.isPending ? 'Deleting…' : 'Confirm deletion'}
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Subscription */}
        <section className="glass-card p-6 overflow-hidden relative">
          <div className="absolute inset-0 bg-gradient-to-br from-accent-blue/10 via-accent-purple/5 to-transparent pointer-events-none" />
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-4">
              <CreditCard className="w-4 h-4 text-accent-blue" />
              <h2 className="font-semibold text-sm text-text-primary">Your Plan: <span className="capitalize text-accent-blue">{user?.subscription}</span></h2>
            </div>
            {user?.subscription === 'free' ? (
              <>
                <p className="text-text-secondary text-sm mb-4">Upgrade to Pro for unlimited AI sessions and counsellor booking.</p>
                <button className="btn-primary text-sm flex items-center gap-2">
                  Upgrade to Pro — $9/mo <ArrowRight className="w-4 h-4" />
                </button>
              </>
            ) : (
              <p className="text-text-secondary text-sm">You have full access to all features. Thank you for supporting HealyMate! 💙</p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

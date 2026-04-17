'use client';

import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/store/authStore';
import { apiClient } from '@/lib/api/client';
import Link from 'next/link';
import {
  TrendingUp,
  Flame,
  BookOpen,
  Sparkles,
  MessageCircle,
  Heart,
  ArrowRight,
  Activity,
  Calendar,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

interface JournalEntry {
  _id: string;
  moodScore: number;
  tags: string[];
  createdAt: string;
  sentimentSummary?: { label: string; score: number } | null;
}

const moodEmoji = (s: number) =>
  s >= 8 ? '😄' : s >= 6 ? '🙂' : s >= 4 ? '😐' : s >= 2 ? '😔' : '😢';

const CustomTooltip = ({ active, payload }: { active?: boolean; payload?: Array<{ value: number; payload: { day: string } }> }) => {
  if (active && payload && payload.length) {
    return (
      <div className="tooltip-card">
        <p className="font-semibold">{payload[0].payload.day}</p>
        <p className="text-accent-blue-light">Mood: {payload[0].value}/10</p>
      </div>
    );
  }
  return null;
};

export default function DashboardPage() {
  const { user } = useAuthStore();
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  const { data: journalsData } = useQuery({
    queryKey: ['journals'],
    queryFn: () => apiClient.get('/journals?limit=7').then((r) => r.data),
  });

  const entries: JournalEntry[] = journalsData?.data ?? [];
  const avgMood = entries.length
    ? Math.round(entries.reduce((a: number, e: JournalEntry) => a + e.moodScore, 0) / entries.length * 10) / 10
    : null;

  // Build chart data from entries (last 7 days)
  const chartData = entries
    .slice()
    .reverse()
    .map((e) => ({
      day: new Date(e.createdAt).toLocaleDateString('en-US', { weekday: 'short' }),
      mood: e.moodScore,
    }));

  const stats = [
    {
      label: 'Avg Mood',
      value: avgMood ? `${avgMood}` : '—',
      sub: '/10',
      icon: <Activity className="w-5 h-5" />,
      gradient: 'gradient-blue',
      glow: 'shadow-glow-blue',
      bgMuted: 'bg-accent-blue-muted',
      textColor: 'text-accent-blue-light',
    },
    {
      label: 'Day Streak',
      value: entries.length > 0 ? `${Math.min(entries.length, 7)}` : '0',
      sub: 'days',
      icon: <Flame className="w-5 h-5" />,
      gradient: 'gradient-green',
      glow: 'shadow-glow-green',
      bgMuted: 'bg-accent-green-muted',
      textColor: 'text-accent-green-light',
    },
    {
      label: 'Entries',
      value: entries.length.toString(),
      sub: 'total',
      icon: <BookOpen className="w-5 h-5" />,
      gradient: 'gradient-purple',
      glow: 'shadow-glow-purple',
      bgMuted: 'bg-accent-purple-muted',
      textColor: 'text-accent-purple-light',
    },
    {
      label: 'Plan',
      value: user?.subscription ?? 'free',
      sub: '',
      icon: <Sparkles className="w-5 h-5" />,
      gradient: 'gradient-cyan',
      glow: 'shadow-glow-cyan',
      bgMuted: 'bg-accent-cyan-muted',
      textColor: 'text-accent-cyan-light',
    },
  ];

  const quickActions = [
    {
      href: '/journal',
      icon: <BookOpen className="w-6 h-6" />,
      title: 'Write in Journal',
      desc: 'Capture your thoughts',
      gradient: 'from-blue-600/20 to-purple-600/10',
      iconBg: 'bg-accent-blue-muted',
      iconColor: 'text-accent-blue',
    },
    {
      href: '/chat',
      icon: <MessageCircle className="w-6 h-6" />,
      title: 'Talk to AI',
      desc: "I'm here to listen",
      gradient: 'from-purple-600/20 to-cyan-600/10',
      iconBg: 'bg-accent-purple-muted',
      iconColor: 'text-accent-purple',
    },
    {
      href: '/coping',
      icon: <Heart className="w-6 h-6" />,
      title: 'Coping Exercise',
      desc: 'Evidence-based tools',
      gradient: 'from-green-600/20 to-blue-600/10',
      iconBg: 'bg-accent-green-muted',
      iconColor: 'text-accent-green',
    },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-20 lg:pb-0">
      {/* ── Greeting Hero ── */}
      <div className="flex items-center justify-between">
        <div className="animate-slide-up">
          <h1 className="text-2xl sm:text-3xl font-bold text-text-primary mb-1">
            {greeting}, <span className="gradient-text-blue">{user?.name?.split(' ')[0]}</span> 👋
          </h1>
          <p className="text-text-secondary text-sm sm:text-base">How are you feeling today?</p>
        </div>
        <div className="hidden sm:flex items-center gap-2 text-xs text-text-muted">
          <Calendar className="w-3.5 h-3.5" />
          {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
        </div>
      </div>

      {/* ── Stats Cards ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {stats.map((stat, i) => (
          <div key={i} className={`glass-card p-4 sm:p-5 ${stat.glow}`} style={{ animationDelay: `${i * 0.08}s` }}>
            <div className="flex items-center justify-between mb-3">
              <div className={`w-10 h-10 rounded-xl ${stat.bgMuted} flex items-center justify-center ${stat.textColor}`}>
                {stat.icon}
              </div>
              <TrendingUp className="w-4 h-4 text-accent-green opacity-60" />
            </div>
            <div>
              <span className="text-2xl sm:text-3xl font-bold text-text-primary capitalize">{stat.value}</span>
              {stat.sub && <span className="text-sm text-text-muted ml-1">{stat.sub}</span>}
            </div>
            <p className="text-xs text-text-muted mt-1 font-medium">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* ── Mood Trend Chart + Quick Actions ── */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        {/* Chart — takes 3 cols */}
        <div className="lg:col-span-3 glass-card p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-semibold text-base text-text-primary">Mood Trend</h2>
              <p className="text-xs text-text-muted mt-0.5">Your emotional patterns this week</p>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-accent-blue" />
              <span className="text-xs text-text-muted">Mood Score</span>
            </div>
          </div>
          {chartData.length > 1 ? (
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="moodGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.06)" />
                <XAxis dataKey="day" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 10]} tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area
                  type="monotone"
                  dataKey="mood"
                  stroke="#3b82f6"
                  strokeWidth={2.5}
                  fill="url(#moodGradient)"
                  dot={{ fill: '#3b82f6', strokeWidth: 0, r: 4 }}
                  activeDot={{ r: 6, fill: '#60a5fa', stroke: '#3b82f6', strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[200px] flex items-center justify-center text-text-muted text-sm">
              <div className="text-center">
                <Activity className="w-8 h-8 mx-auto mb-2 opacity-40" />
                <p>Add more journal entries to see your mood trend</p>
              </div>
            </div>
          )}
        </div>

        {/* Quick Actions — takes 2 cols */}
        <div className="lg:col-span-2 space-y-3">
          {quickActions.map((action, i) => (
            <Link key={i} href={action.href}
              className={`glass-card p-4 sm:p-5 flex items-center gap-4 bg-gradient-to-r ${action.gradient} group cursor-pointer`}>
              <div className={`w-12 h-12 rounded-xl ${action.iconBg} flex items-center justify-center ${action.iconColor} group-hover:scale-110 transition-transform`}>
                {action.icon}
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-sm text-text-primary">{action.title}</h3>
                <p className="text-xs text-text-muted mt-0.5">{action.desc}</p>
              </div>
              <ArrowRight className="w-4 h-4 text-text-muted group-hover:text-text-primary group-hover:translate-x-1 transition-all" />
            </Link>
          ))}
        </div>
      </div>

      {/* ── Recent Entries ── */}
      <div className="glass-card p-5 sm:p-6">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="font-semibold text-base text-text-primary">Recent Journal Entries</h2>
            <p className="text-xs text-text-muted mt-0.5">Your latest reflections</p>
          </div>
          <Link href="/journal" className="text-xs text-accent-blue hover:text-accent-blue-light transition-colors flex items-center gap-1 font-medium">
            View all <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
        {entries.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 rounded-2xl bg-accent-blue-muted flex items-center justify-center mx-auto mb-4">
              <BookOpen className="w-8 h-8 text-accent-blue opacity-60" />
            </div>
            <p className="text-text-secondary text-sm mb-4">No journal entries yet.</p>
            <Link href="/journal" className="btn-primary text-sm inline-flex items-center gap-2">
              Write your first entry <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="space-y-2">
            {entries.slice(0, 5).map((entry, i) => (
              <div key={entry._id}
                className="flex items-center gap-4 p-3 sm:p-4 rounded-xl hover:bg-white/[0.03] transition-all group"
                style={{ animationDelay: `${i * 0.05}s` }}>
                <div className="w-10 h-10 rounded-xl bg-accent-blue-muted flex items-center justify-center text-xl flex-shrink-0">
                  {moodEmoji(entry.moodScore)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-semibold text-text-primary">Mood: {entry.moodScore}/10</span>
                    {entry.sentimentSummary && (
                      <span className={`badge ${
                        entry.sentimentSummary.label === 'positive'
                          ? 'bg-accent-green-muted text-accent-green'
                          : entry.sentimentSummary.label === 'negative'
                            ? 'bg-danger-muted text-danger'
                            : 'bg-accent-amber-muted text-accent-amber'
                      }`}>
                        {entry.sentimentSummary.label}
                      </span>
                    )}
                  </div>
                  {entry.tags?.length > 0 && (
                    <div className="flex gap-1.5 mt-1.5 flex-wrap">
                      {entry.tags.slice(0, 3).map((tag: string) => (
                        <span key={tag} className="text-[10px] px-2 py-0.5 rounded-full bg-white/[0.06] text-text-muted font-medium">#{tag}</span>
                      ))}
                    </div>
                  )}
                </div>
                <span className="text-[11px] text-text-muted flex-shrink-0 hidden sm:block">
                  {new Date(entry.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

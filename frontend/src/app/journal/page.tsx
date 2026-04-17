'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api/client';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus, X, BookOpen, Tag, AlertCircle } from 'lucide-react';

const journalSchema = z.object({
  content: z.string().min(1, 'Write something first'),
  moodScore: z.number().min(1).max(10),
  tags: z.string().optional(),
});
type JournalForm = z.infer<typeof journalSchema>;

interface JournalEntry {
  _id: string;
  content?: string;
  moodScore: number;
  tags: string[];
  createdAt: string;
  sentimentSummary?: { label: string; score: number } | null;
}

const moodEmoji = (s: number) => s >= 8 ? '😄' : s >= 6 ? '🙂' : s >= 4 ? '😐' : s >= 2 ? '😔' : '😢';
const moodColor = (s: number) => s >= 7 ? 'text-accent-green' : s >= 4 ? 'text-accent-amber' : 'text-danger';

export default function JournalPage() {
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [mood, setMood] = useState(5);

  const { data, isLoading } = useQuery({
    queryKey: ['journals'],
    queryFn: () => apiClient.get('/journals').then(r => r.data),
  });

  const { register, handleSubmit, reset, formState: { errors } } = useForm<JournalForm>({
    resolver: zodResolver(journalSchema),
    defaultValues: { moodScore: 5 },
  });

  const createMutation = useMutation({
    mutationFn: (body: { content: string; moodScore: number; tags: string[] }) =>
      apiClient.post('/journals', body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['journals'] });
      reset();
      setShowForm(false);
      setMood(5);
    },
  });

  const onSubmit = (data: JournalForm) => {
    createMutation.mutate({
      content: data.content,
      moodScore: mood,
      tags: data.tags ? data.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
    });
  };

  const entries: JournalEntry[] = data?.data ?? [];

  return (
    <div className="max-w-3xl mx-auto pb-20 lg:pb-0">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-text-primary tracking-tight">My Journal</h1>
          <p className="text-text-secondary text-sm mt-1">Your private, encrypted space</p>
        </div>
        <button onClick={() => setShowForm(!showForm)}
          className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all flex items-center gap-2 ${
            showForm ? 'btn-ghost text-danger' : 'btn-primary'
          }`}>
          {showForm ? <><X className="w-4 h-4" /> Cancel</> : <><Plus className="w-4 h-4" /> New Entry</>}
        </button>
      </div>

      {/* Write form */}
      {showForm && (
        <div className="glass-card p-6 mb-6 animate-slide-up">
          <h2 className="font-semibold text-base text-text-primary mb-5">New Entry</h2>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {/* Mood slider */}
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-3">
                How are you feeling?{' '}
                <span className="text-2xl">{moodEmoji(mood)}</span>{' '}
                <span className={`font-bold ${moodColor(mood)}`}>{mood}/10</span>
              </label>
              <input type="range" min={1} max={10} value={mood}
                onChange={e => setMood(Number(e.target.value))}
                className="w-full accent-[var(--color-accent-blue)] cursor-pointer h-2" />
              <div className="flex justify-between text-xs text-text-muted mt-1.5">
                <span>Very low</span><span>Great</span>
              </div>
            </div>
            {/* Content */}
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-1.5">Journal entry</label>
              <textarea {...register('content')} rows={6}
                className="input-field resize-none"
                placeholder="Write freely — this is your private space…" />
              {errors.content && <p className="text-danger text-xs mt-1.5 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{errors.content.message}</p>}
            </div>
            {/* Tags */}
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-1.5 flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5" /> Tags <span className="text-text-muted font-normal">(comma separated)</span>
              </label>
              <input {...register('tags')} type="text" className="input-field" placeholder="anxiety, gratitude, work…" />
            </div>
            <button type="submit" disabled={createMutation.isPending}
              className="w-full py-3.5 rounded-xl btn-primary text-sm disabled:opacity-60">
              {createMutation.isPending ? 'Saving…' : 'Save entry'}
            </button>
          </form>
        </div>
      )}

      {/* Entries list */}
      {isLoading ? (
        <div className="space-y-3">{[...Array(3)].map((_, i) => (
          <div key={i} className="skeleton h-24 rounded-2xl" />
        ))}</div>
      ) : entries.length === 0 ? (
        <div className="text-center py-20">
          <div className="w-16 h-16 rounded-2xl bg-accent-blue-muted flex items-center justify-center mx-auto mb-4">
            <BookOpen className="w-8 h-8 text-accent-blue opacity-60" />
          </div>
          <p className="text-text-secondary text-sm">No entries yet. Write your first one!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {entries.map((entry, i) => (
            <div key={entry._id} className="glass-card p-5" style={{ animationDelay: `${i * 0.04}s` }}>
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-accent-blue-muted flex items-center justify-center text-2xl flex-shrink-0">
                    {moodEmoji(entry.moodScore)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`font-semibold text-sm ${moodColor(entry.moodScore)}`}>Mood {entry.moodScore}/10</span>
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
                    <p className="text-xs text-text-muted mt-0.5">
                      {new Date(entry.createdAt).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                    </p>
                  </div>
                </div>
              </div>
              {entry.tags?.length > 0 && (
                <div className="flex gap-1.5 mt-3 flex-wrap">
                  {entry.tags.map((tag: string) => (
                    <span key={tag} className="text-[10px] px-2 py-0.5 rounded-full bg-white/[0.06] text-text-muted font-medium">#{tag}</span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

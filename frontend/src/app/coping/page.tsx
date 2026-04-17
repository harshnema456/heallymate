'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api/client';
import { Wind, Leaf, Brain, PenLine, Footprints, CheckCircle, Clock, ChevronDown, ChevronUp } from 'lucide-react';

interface CopingExercise {
  _id: string;
  title: string;
  description: string;
  category: string;
  durationMinutes: number;
  steps: string[];
  tags: string[];
  isFavourite?: boolean;
  isCompleted?: boolean;
}

const categoryMeta: Record<string, { icon: React.ReactNode; color: string; bg: string; border: string }> = {
  breathing: { icon: <Wind className="w-5 h-5" />, color: 'text-accent-blue', bg: 'bg-accent-blue-muted', border: 'border-accent-blue/20' },
  grounding: { icon: <Leaf className="w-5 h-5" />, color: 'text-accent-green', bg: 'bg-accent-green-muted', border: 'border-accent-green/20' },
  cbt: { icon: <Brain className="w-5 h-5" />, color: 'text-accent-purple', bg: 'bg-accent-purple-muted', border: 'border-accent-purple/20' },
  journaling: { icon: <PenLine className="w-5 h-5" />, color: 'text-accent-amber', bg: 'bg-accent-amber-muted', border: 'border-accent-amber/20' },
  movement: { icon: <Footprints className="w-5 h-5" />, color: 'text-accent-cyan', bg: 'bg-accent-cyan-muted', border: 'border-accent-cyan/20' },
};

export default function CopingPage() {
  const qc = useQueryClient();
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['coping'],
    queryFn: () => apiClient.get('/coping').then(r => r.data),
  });

  const completeMutation = useMutation({
    mutationFn: (id: string) => apiClient.post(`/coping/${id}/complete`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['coping'] }),
  });

  const exercises: CopingExercise[] = data?.data ?? [];
  const filtered = activeCategory ? exercises.filter(e => e.category === activeCategory) : exercises;

  return (
    <div className="max-w-4xl mx-auto pb-20 lg:pb-0">
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-text-primary tracking-tight">Coping Tools</h1>
        <p className="text-text-secondary text-sm mt-1">Evidence-based exercises personalized for you</p>
      </div>

      {/* Category filter pills */}
      <div className="flex gap-2 flex-wrap mb-6">
        <button
          onClick={() => setActiveCategory(null)}
          className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
            !activeCategory ? 'btn-primary py-2 px-3.5' : 'glass text-text-secondary hover:text-text-primary'
          }`}>
          All
        </button>
        {Object.entries(categoryMeta).map(([cat, meta]) => (
          <button key={cat}
            onClick={() => setActiveCategory(activeCategory === cat ? null : cat)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 capitalize ${
              activeCategory === cat
                ? `${meta.bg} ${meta.color}`
                : 'glass text-text-secondary hover:text-text-primary'
            }`}>
            {meta.icon} {cat}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[...Array(4)].map((_, i) => <div key={i} className="skeleton h-48 rounded-2xl" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20">
          <div className="w-16 h-16 rounded-2xl bg-accent-purple-muted flex items-center justify-center mx-auto mb-4">
            <Brain className="w-8 h-8 text-accent-purple opacity-60" />
          </div>
          <p className="text-text-secondary text-sm">No exercises found. Check back soon!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((ex) => {
            const meta = categoryMeta[ex.category] ?? categoryMeta.cbt;
            const isExpanded = expandedId === ex._id;
            return (
              <div key={ex._id} className={`glass-card p-5 ${meta.border} border`}>
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-start gap-3">
                    <div className={`w-10 h-10 rounded-xl ${meta.bg} flex items-center justify-center ${meta.color} flex-shrink-0`}>
                      {meta.icon}
                    </div>
                    <div>
                      <h3 className="font-semibold text-sm text-text-primary">{ex.title}</h3>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-[10px] text-text-muted capitalize font-medium">{ex.category}</span>
                        <span className="text-text-muted text-[10px]">·</span>
                        <span className="text-[10px] text-text-muted flex items-center gap-0.5"><Clock className="w-3 h-3" /> {ex.durationMinutes} min</span>
                      </div>
                    </div>
                  </div>
                  {ex.isCompleted && <CheckCircle className="w-5 h-5 text-accent-green flex-shrink-0" />}
                </div>
                <p className="text-xs text-text-secondary mb-3 leading-relaxed">{ex.description}</p>
                
                {ex.steps?.length > 0 && (
                  <div className="mb-3">
                    <button onClick={() => setExpandedId(isExpanded ? null : ex._id)}
                      className="text-xs text-text-muted flex items-center gap-1 hover:text-text-secondary transition-colors">
                      {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                      {isExpanded ? 'Hide steps' : `Show ${ex.steps.length} steps`}
                    </button>
                    {isExpanded && (
                      <ol className="space-y-1.5 mt-2 animate-slide-up">
                        {ex.steps.map((step, i) => (
                          <li key={i} className="text-xs flex gap-2">
                            <span className={`w-5 h-5 rounded-lg ${meta.bg} ${meta.color} flex items-center justify-center flex-shrink-0 text-[10px] font-bold`}>{i + 1}</span>
                            <span className="text-text-secondary leading-relaxed">{step}</span>
                          </li>
                        ))}
                      </ol>
                    )}
                  </div>
                )}
                
                <button onClick={() => completeMutation.mutate(ex._id)} disabled={ex.isCompleted || completeMutation.isPending}
                  className={`w-full py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    ex.isCompleted
                      ? 'bg-accent-green-muted text-accent-green cursor-default'
                      : 'btn-primary'
                  }`}>
                  {ex.isCompleted ? '✓ Completed' : 'Mark complete'}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

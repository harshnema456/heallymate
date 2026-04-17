'use client';

import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api/client';
import { Star, BadgeCheck, Globe, Calendar, ArrowRight } from 'lucide-react';

interface Counsellor {
  _id: string;
  bio: string;
  specialties: string[];
  languages: string[];
  rating: number;
  reviewCount: number;
  isVerified: boolean;
  photoUrl?: string;
  userId?: { name: string; email: string };
}

export default function CounsellorsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['counsellors'],
    queryFn: () => apiClient.get('/counsellors').then(r => r.data),
  });

  const counsellors: Counsellor[] = data?.data ?? [];

  return (
    <div className="max-w-4xl mx-auto pb-20 lg:pb-0">
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-text-primary tracking-tight">Counsellors</h1>
        <p className="text-text-secondary text-sm mt-1">Connect with verified mental health professionals</p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[...Array(4)].map((_, i) => <div key={i} className="skeleton h-64 rounded-2xl" />)}
        </div>
      ) : counsellors.length === 0 ? (
        <div className="text-center py-20">
          <div className="w-20 h-20 rounded-2xl gradient-cyan flex items-center justify-center mx-auto mb-5 shadow-glow-cyan">
            <Calendar className="w-10 h-10 text-white" />
          </div>
          <h2 className="text-xl font-bold text-text-primary mb-2">Coming Soon</h2>
          <p className="text-text-secondary text-sm max-w-sm mx-auto">Our counsellor network is growing. Check back soon to connect with verified professionals.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {counsellors.map((c) => (
            <div key={c._id} className="glass-card p-6 group">
              {/* Header with photo & info */}
              <div className="flex items-start gap-4 mb-4">
                <div className="w-16 h-16 rounded-2xl gradient-purple flex items-center justify-center text-2xl flex-shrink-0 shadow-glow-purple overflow-hidden">
                  {c.photoUrl
                    ? <img src={c.photoUrl} alt="Counsellor" className="w-full h-full rounded-2xl object-cover" />
                    : <span className="text-white font-bold text-lg">{c.userId?.name?.charAt(0) ?? 'C'}</span>
                  }
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-text-primary truncate">{c.userId?.name ?? 'Counsellor'}</h3>
                    {c.isVerified && (
                      <BadgeCheck className="w-4 h-4 text-accent-blue flex-shrink-0" />
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 mt-1">
                    <div className="flex items-center gap-0.5">
                      {[1,2,3,4,5].map(i => (
                        <Star key={i} className={`w-3.5 h-3.5 ${i <= Math.round(c.rating ?? 0) ? 'text-accent-amber fill-accent-amber' : 'text-text-muted'}`} />
                      ))}
                    </div>
                    <span className="text-xs text-text-secondary font-medium">{c.rating?.toFixed(1) ?? '—'}</span>
                    <span className="text-[10px] text-text-muted">({c.reviewCount ?? 0})</span>
                  </div>
                </div>
              </div>

              {/* Bio */}
              <p className="text-xs text-text-secondary leading-relaxed mb-4 line-clamp-2">{c.bio}</p>

              {/* Specialties */}
              <div className="flex flex-wrap gap-1.5 mb-3">
                {c.specialties?.slice(0, 4).map(s => (
                  <span key={s} className="badge bg-accent-purple-muted text-accent-purple-light capitalize">{s}</span>
                ))}
              </div>

              {/* Language */}
              <div className="flex items-center gap-1.5 mb-4 text-text-muted">
                <Globe className="w-3.5 h-3.5" />
                <span className="text-xs">{c.languages?.join(', ')}</span>
              </div>

              {/* CTA */}
              <button className="w-full py-3 rounded-xl btn-primary text-sm flex items-center justify-center gap-2 group-hover:shadow-lg transition-shadow">
                Book a Session <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

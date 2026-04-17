'use client';

import { useState, useRef, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api/client';
import { Send, Plus, Bot, User, Loader2 } from 'lucide-react';

interface Message { role: 'user' | 'assistant'; content: string; timestamp: string; }
interface Session { _id: string; agentType: string; createdAt: string; messages?: Message[]; }

const agentLabels: Record<string, string> = {
  general: 'General Support',
  cbt: 'CBT Therapist',
  sfbt: 'Solution-Focused',
};

const agentColors: Record<string, string> = {
  general: 'bg-accent-blue-muted text-accent-blue',
  cbt: 'bg-accent-purple-muted text-accent-purple',
  sfbt: 'bg-accent-green-muted text-accent-green',
};

export default function ChatPage() {
  const qc = useQueryClient();
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [input, setInput] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  const { data: sessionsData } = useQuery({
    queryKey: ['sessions'],
    queryFn: () => apiClient.get('/sessions').then(r => r.data),
  });

  const { data: sessionData } = useQuery({
    queryKey: ['session', activeSessionId],
    queryFn: () => apiClient.get(`/sessions/${activeSessionId}`).then(r => r.data),
    enabled: !!activeSessionId,
  });

  const createSession = useMutation({
    mutationFn: (agentType: string) => apiClient.post('/sessions', { agentType }),
    onSuccess: (res) => {
      qc.invalidateQueries({ queryKey: ['sessions'] });
      setActiveSessionId(res.data.data._id);
    },
  });

  const sendMessage = useMutation({
    mutationFn: (content: string) =>
      apiClient.post(`/sessions/${activeSessionId}/messages`, { role: 'user', content }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['session', activeSessionId] });
      setInput('');
    },
  });

  const sessions: Session[] = sessionsData?.data ?? [];
  const messages: Message[] = sessionData?.data?.messages ?? [];

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = () => {
    if (!input.trim() || !activeSessionId || sendMessage.isPending) return;
    sendMessage.mutate(input.trim());
  };

  return (
    <div className="max-w-6xl mx-auto h-[calc(100vh-6rem)] lg:h-[calc(100vh-4rem)] flex gap-4 pb-16 lg:pb-0">
      {/* Sidebar — session history */}
      <div className="hidden md:flex flex-col w-64 flex-shrink-0">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-sm text-text-primary">Sessions</h2>
        </div>
        <div className="space-y-1.5 mb-4">
          {(['general', 'cbt', 'sfbt'] as const).map(type => (
            <button key={type} onClick={() => createSession.mutate(type)} disabled={createSession.isPending}
              className={`w-full text-left px-3 py-2.5 rounded-xl text-sm font-medium transition-all flex items-center gap-2 ${agentColors[type]} hover:opacity-80`}>
              <Plus className="w-3.5 h-3.5" />
              {agentLabels[type]}
            </button>
          ))}
        </div>
        <div className="flex-1 overflow-y-auto space-y-1">
          {sessions.map((s) => (
            <button key={s._id} onClick={() => setActiveSessionId(s._id)}
              className={`w-full text-left px-3 py-3 rounded-xl text-sm transition-all ${
                activeSessionId === s._id
                  ? 'bg-accent-blue-muted text-accent-blue-light border border-accent-blue/20'
                  : 'hover:bg-white/[0.04] text-text-secondary'
              }`}>
              <p className="font-medium text-xs">{agentLabels[s.agentType] ?? s.agentType}</p>
              <p className="text-[10px] opacity-60 mt-0.5">{new Date(s.createdAt).toLocaleDateString()}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Chat area */}
      <div className="flex-1 flex flex-col glass-card overflow-hidden">
        {!activeSessionId ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
            <div className="w-20 h-20 rounded-2xl gradient-blue flex items-center justify-center mb-5 shadow-glow-blue">
              <Bot className="w-10 h-10 text-white" />
            </div>
            <h2 className="text-xl font-bold text-text-primary mb-2">Start a conversation</h2>
            <p className="text-text-secondary text-sm mb-6 max-w-sm">Choose an AI counsellor style to begin your session.</p>
            <div className="flex gap-3 flex-wrap justify-center">
              {(['general', 'cbt', 'sfbt'] as const).map(type => (
                <button key={type} onClick={() => createSession.mutate(type)}
                  className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${agentColors[type]} hover:opacity-80`}>
                  {agentLabels[type]}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <>
            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
              {messages.length === 0 && (
                <div className="text-center py-10 text-text-muted text-sm">
                  <Bot className="w-8 h-8 mx-auto mb-2 opacity-40" />
                  Session started. Say hello 👋
                </div>
              )}
              {messages.map((msg, i) => (
                <div key={i} className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  {msg.role === 'assistant' && (
                    <div className="w-8 h-8 rounded-xl gradient-blue flex items-center justify-center flex-shrink-0 mt-1">
                      <Bot className="w-4 h-4 text-white" />
                    </div>
                  )}
                  <div className={`max-w-[75%] px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                    msg.role === 'user'
                      ? 'gradient-blue text-white rounded-br-md'
                      : 'glass text-text-primary rounded-bl-md'
                  }`}>
                    {msg.content}
                  </div>
                  {msg.role === 'user' && (
                    <div className="w-8 h-8 rounded-xl gradient-purple flex items-center justify-center flex-shrink-0 mt-1">
                      <User className="w-4 h-4 text-white" />
                    </div>
                  )}
                </div>
              ))}
              {sendMessage.isPending && (
                <div className="flex gap-3 justify-start">
                  <div className="w-8 h-8 rounded-xl gradient-blue flex items-center justify-center flex-shrink-0 mt-1">
                    <Bot className="w-4 h-4 text-white" />
                  </div>
                  <div className="glass px-4 py-3 rounded-2xl rounded-bl-md flex items-center gap-1.5">
                    {[0,1,2].map(i => (
                      <span key={i} className="w-2 h-2 bg-accent-blue rounded-full animate-bounce" style={{ animationDelay: `${i*0.15}s` }} />
                    ))}
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            {/* Input */}
            <div className="p-4 border-t border-border-subtle">
              <div className="flex gap-3">
                <input value={input} onChange={e => setInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && !e.shiftKey && handleSend()}
                  placeholder="Share what's on your mind…"
                  className="input-field flex-1" />
                <button onClick={handleSend} disabled={!input.trim() || sendMessage.isPending}
                  className="btn-primary px-4 py-3 text-sm flex items-center gap-2 disabled:opacity-40">
                  {sendMessage.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

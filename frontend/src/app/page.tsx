import Link from 'next/link';
import type { Metadata } from 'next';
import {
  Shield,
  Brain,
  BookOpen,
  Heart,
  Users,
  BarChart3,
  ArrowRight,
  Sparkles,
  Check,
  Zap,
} from 'lucide-react';

export const metadata: Metadata = {
  title: 'HealyMate — Your Mental Wellness Companion',
  description: 'AI-powered journaling, coping tools, and compassionate AI counsellors. Private, secure, always here.',
};

const features = [
  { icon: <BookOpen className="w-6 h-6" />, title: 'Encrypted Journaling', description: 'Write freely with AES-256-GCM encryption. Your journal is yours alone — we never read it.', color: 'text-accent-blue', bg: 'bg-accent-blue-muted' },
  { icon: <Brain className="w-6 h-6" />, title: 'AI Counsellors', description: 'Chat with empathetic AI agents trained in CBT and SFBT therapeutic approaches.', color: 'text-accent-purple', bg: 'bg-accent-purple-muted' },
  { icon: <BarChart3 className="w-6 h-6" />, title: 'Mood Tracking', description: 'Visualize emotional patterns over time with sentiment analysis and mood trend charts.', color: 'text-accent-cyan', bg: 'bg-accent-cyan-muted' },
  { icon: <Heart className="w-6 h-6" />, title: 'Coping Tools', description: 'Evidence-based exercises — breathing, grounding, CBT worksheets — personalized for you.', color: 'text-accent-green', bg: 'bg-accent-green-muted' },
  { icon: <Users className="w-6 h-6" />, title: 'Real Counsellors', description: 'Connect with verified human counsellors when you need deeper professional support.', color: 'text-accent-amber', bg: 'bg-accent-amber-muted' },
  { icon: <Shield className="w-6 h-6" />, title: 'Privacy First', description: 'GDPR-compliant, HIPAA-aligned. Export or delete your data anytime, no questions asked.', color: 'text-accent-blue-light', bg: 'bg-accent-blue-muted' },
];

const steps = [
  { title: 'Create your account', description: 'Sign up in under a minute. No credit card needed.' },
  { title: 'Journal or chat', description: 'Write in your private journal or start an AI conversation.' },
  { title: 'Track your growth', description: 'See patterns, celebrate progress, access personalized tools.' },
];

const pricing = [
  {
    name: 'Free',
    price: '$0',
    period: '/month',
    features: ['Unlimited journaling', 'AI chat (20 sessions/day)', '10 coping exercises', 'Mood tracking'],
    cta: 'Start Free',
    highlight: false,
  },
  {
    name: 'Pro',
    price: '$9',
    period: '/month',
    features: ['Everything in Free', 'Unlimited AI sessions', 'All coping exercises', 'Counsellor booking', 'Priority support'],
    cta: 'Get Pro',
    highlight: true,
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-navy-deep text-text-primary">
      {/* ── Header ── */}
      <header className="fixed top-0 inset-x-0 z-50 glass border-b border-border-subtle">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl gradient-blue flex items-center justify-center shadow-glow-blue group-hover:shadow-lg transition-shadow">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-lg tracking-tight">HealyMate</span>
          </Link>
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-text-secondary">
            <Link href="/about" className="hover:text-text-primary transition-colors">About</Link>
            <Link href="/contact" className="hover:text-text-primary transition-colors">Contact</Link>
          </nav>
          <div className="flex items-center gap-3">
            <Link href="/login" className="hidden sm:block text-sm font-medium px-4 py-2 rounded-xl btn-ghost">
              Log in
            </Link>
            <Link href="/register" className="text-sm font-semibold btn-primary">
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* ── Hero ── */}
      <section className="relative pt-32 pb-24 px-6 overflow-hidden">
        {/* Background orbs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-[500px] h-[500px] rounded-full bg-accent-blue/[0.06] blur-[100px]" />
          <div className="absolute top-60 -left-40 w-[400px] h-[400px] rounded-full bg-accent-purple/[0.05] blur-[100px]" />
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] rounded-full bg-accent-cyan/[0.03] blur-[80px]" />
        </div>

        <div className="max-w-4xl mx-auto text-center relative z-10 animate-slide-up">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass text-sm font-medium mb-8 text-text-secondary">
            <span className="w-2 h-2 rounded-full bg-accent-green animate-pulse" />
            Private · Encrypted · Always Available
          </div>
          <h1 className="text-4xl sm:text-5xl md:text-7xl font-extrabold leading-[1.1] mb-6 tracking-tight">
            Your mental wellness{' '}
            <span className="gradient-text-hero">companion</span>.<br />
            Always listening, always here.
          </h1>
          <p className="text-lg sm:text-xl text-text-secondary max-w-2xl mx-auto mb-10 leading-relaxed">
            Journal your thoughts, track emotional patterns, chat with compassionate AI counsellors, and access evidence-based coping tools — all in one private, secure space.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/register" className="btn-primary text-base px-8 py-4 rounded-2xl flex items-center justify-center gap-2 group">
              Start Free Today
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link href="/about" className="btn-ghost text-base px-8 py-4 rounded-2xl text-center">
              Learn More
            </Link>
          </div>
        </div>
      </section>

      {/* ── Features ── */}
      <section className="py-24 px-6 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-white/[0.01] to-transparent pointer-events-none" />
        <div className="max-w-6xl mx-auto relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4 tracking-tight">Everything you need to thrive</h2>
            <p className="text-lg text-text-secondary max-w-xl mx-auto">
              Built with clinical care and cutting-edge AI to support your mental wellness journey.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {features.map((feature, i) => (
              <div key={i} className="glass-card p-6 group" style={{ animationDelay: `${i * 0.05}s` }}>
                <div className={`w-12 h-12 rounded-xl ${feature.bg} flex items-center justify-center ${feature.color} mb-4 group-hover:scale-110 transition-transform`}>
                  {feature.icon}
                </div>
                <h3 className="font-semibold text-base text-text-primary mb-2">{feature.title}</h3>
                <p className="text-sm text-text-secondary leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How It Works ── */}
      <section className="py-24 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4 tracking-tight">How it works</h2>
          <p className="text-lg text-text-secondary mb-16">Three simple steps to better mental wellness.</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {steps.map((step, i) => (
              <div key={i} className="relative">
                {i < steps.length - 1 && (
                  <div className="hidden md:block absolute top-8 left-[60%] w-full h-[2px] bg-gradient-to-r from-accent-blue/30 to-transparent" />
                )}
                <div className="relative z-10">
                  <div className="w-16 h-16 rounded-2xl gradient-blue text-white font-bold text-xl flex items-center justify-center mx-auto mb-5 shadow-glow-blue">
                    {i + 1}
                  </div>
                  <h3 className="font-semibold text-base mb-2">{step.title}</h3>
                  <p className="text-sm text-text-secondary">{step.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Pricing ── */}
      <section className="py-24 px-6 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-accent-blue/[0.03] via-accent-purple/[0.02] to-transparent pointer-events-none" />
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4 tracking-tight">Start free. Grow with us.</h2>
          <p className="text-lg text-text-secondary mb-12 max-w-xl mx-auto">
            No credit card required. Full access to journaling, AI chat, and coping tools — forever free.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 max-w-2xl mx-auto">
            {pricing.map((plan, i) => (
              <div key={i} className={`glass-card p-8 text-left relative ${plan.highlight ? 'border-accent-blue/30 shadow-glow-blue' : ''}`}>
                {plan.highlight && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="text-xs font-bold uppercase tracking-wider gradient-blue text-white px-4 py-1 rounded-full inline-flex items-center gap-1">
                      <Zap className="w-3 h-3" /> Most Popular
                    </span>
                  </div>
                )}
                <div className="text-xl font-bold mb-1 text-text-primary">{plan.name}</div>
                <div className="mb-5">
                  <span className="text-4xl font-extrabold text-text-primary">{plan.price}</span>
                  <span className="text-sm text-text-muted">{plan.period}</span>
                </div>
                <ul className="space-y-3 mb-6">
                  {plan.features.map((f, j) => (
                    <li key={j} className="flex items-center gap-2.5 text-sm text-text-secondary">
                      <Check className="w-4 h-4 text-accent-green flex-shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
                <Link href="/register" className={`w-full py-3 rounded-xl font-semibold text-sm text-center block transition-all ${
                  plan.highlight
                    ? 'btn-primary'
                    : 'btn-ghost'
                }`}>
                  {plan.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="py-12 px-6 border-t border-border-subtle">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg gradient-blue flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-text-primary">HealyMate</span>
          </div>
          <div className="flex gap-6 text-sm text-text-muted">
            <Link href="/about" className="hover:text-text-primary transition-colors">About</Link>
            <Link href="/contact" className="hover:text-text-primary transition-colors">Contact</Link>
            <Link href="/privacy-policy" className="hover:text-text-primary transition-colors">Privacy Policy</Link>
          </div>
          <p className="text-xs text-text-muted">© {new Date().getFullYear()} HealyMate. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

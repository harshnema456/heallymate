import Link from 'next/link';

export const metadata = {
  title: 'About Us | HealyMate',
  description: 'Learn about our mission to democratize access to mental wellness support.',
};

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-surface-light dark:bg-surface-dark pb-24">
      {/* ── Header ── */}
      <header className="fixed top-0 inset-x-0 z-50 glass border-b border-primary/10 dark:border-white/10">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
              <span className="text-accent text-sm font-bold">H</span>
            </div>
            <span className="font-display font-semibold text-lg text-primary dark:text-accent">HealyMate</span>
          </Link>
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium">
            <Link href="/about" className="text-primary dark:text-accent font-semibold flex items-center gap-2">About</Link>
            <Link href="/contact" className="hover:text-primary dark:hover:text-accent transition-colors">Contact</Link>
          </nav>
          <div className="flex items-center gap-3">
            <Link href="/login" className="text-sm font-medium px-4 py-2 rounded-xl border border-primary/30 hover:border-primary transition-all dark:border-accent/30 dark:hover:border-accent">Log in</Link>
            <Link href="/register" className="hidden sm:inline-block text-sm font-semibold px-4 py-2 rounded-xl bg-primary text-accent hover:bg-primary-light transition-all">Get Started</Link>
          </div>
        </div>
      </header>

      {/* ── Hero ── */}
      <section className="pt-32 pb-16 px-6 max-w-4xl mx-auto text-center animate-slide-up">
        <h1 className="font-display text-4xl md:text-6xl font-bold mb-6 text-primary dark:text-accent">
          Our Mission
        </h1>
        <p className="text-xl text-[var(--color-primary-muted)] leading-relaxed">
          Democratizing access to mental wellness support through empathetic AI agents that are private-first, clinically informed, and always available.
        </p>
      </section>

      {/* ── Founding Story ── */}
      <section className="py-16 px-6 max-w-3xl mx-auto">
        <h2 className="font-display text-3xl font-bold mb-6 text-primary dark:text-white">Our Story</h2>
        <div className="prose dark:prose-invert max-w-none text-[var(--color-primary-muted)] space-y-4">
          <p>
            HealyMate was born out of a simple observation: accessing high-quality mental health support is often too expensive, stigmatized, or restricted by long waiting lists. We wanted to build a bridge—a private, secure space where anyone could process their emotions safely.
          </p>
          <p>
            By combining clinically proven therapeutic frameworks like Cognitive Behavioral Therapy (CBT) and Solution-Focused Brief Therapy (SFBT) with cutting-edge Language Models, we created a compassionate companion that is always there for you.
          </p>
        </div>
      </section>

      {/* ── Privacy First ── */}
      <section className="py-16 px-6 max-w-5xl mx-auto">
        <div className="bg-primary/5 dark:bg-white/5 rounded-3xl p-10 md:p-16 text-center border border-primary/10 dark:border-white/10">
          <div className="w-16 h-16 rounded-2xl bg-success/20 flex items-center justify-center text-3xl mx-auto mb-6">
            🔒
          </div>
          <h2 className="font-display text-3xl font-bold mb-4 text-primary dark:text-white">Privacy is our True North</h2>
          <p className="text-lg text-[var(--color-primary-muted)] max-w-2xl mx-auto">
            Your journal entries are encrypted client-side using AES-256-GCM. Our AI models act upon anonymized data, and we operate under strict clinical-grade data residency rules. Your data is yours. ALWAYS.
          </p>
        </div>
      </section>

      {/* ── Team / Advisory ── */}
      <section className="py-16 px-6 max-w-5xl mx-auto text-center">
        <h2 className="font-display text-3xl font-bold mb-12 text-primary dark:text-white">Clinical Advisory Board</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
          {[1, 2, 3].map((i) => (
            <div key={i} className="p-6 rounded-2xl bg-white/60 dark:bg-white/5 border border-primary/10 dark:border-white/10 hover:-translate-y-1 transition-transform">
              <div className="w-24 h-24 mx-auto rounded-full bg-primary/10 dark:bg-accent/20 mb-4" />
              <h3 className="font-bold text-lg text-primary dark:text-accent">Dr. Jane Doe</h3>
              <p className="text-sm text-[var(--color-primary-muted)]">Clinical Psychologist</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

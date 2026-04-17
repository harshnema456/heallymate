import Link from 'next/link';

export const metadata = {
  title: 'Contact Us | HealyMate',
  description: 'Get in touch with the HealyMate support and partnership team.',
};

export default function ContactPage() {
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
            <Link href="/about" className="hover:text-primary dark:hover:text-accent transition-colors">About</Link>
            <Link href="/contact" className="text-primary dark:text-accent font-semibold flex items-center gap-2">Contact</Link>
          </nav>
          <div className="flex items-center gap-3">
            <Link href="/login" className="text-sm font-medium px-4 py-2 rounded-xl border border-primary/30 hover:border-primary transition-all dark:border-accent/30 dark:hover:border-accent">Log in</Link>
            <Link href="/register" className="hidden sm:inline-block text-sm font-semibold px-4 py-2 rounded-xl bg-primary text-accent hover:bg-primary-light transition-all">Get Started</Link>
          </div>
        </div>
      </header>

      {/* ── Contact Section ── */}
      <section className="pt-32 pb-16 px-6 max-w-5xl mx-auto animate-slide-up">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-16">
          <div>
            <h1 className="font-display text-4xl md:text-5xl font-bold mb-6 text-primary dark:text-accent">
              Get in touch
            </h1>
            <p className="text-lg text-[var(--color-primary-muted)] mb-8">
              Whether you need technical support, have a privacy inquiry, or want to explore partnership opportunities, our team is here for you.
            </p>
            
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-primary/10 dark:bg-accent/20 flex items-center justify-center text-xl shrink-0">✉️</div>
                <div>
                  <h3 className="font-semibold text-primary dark:text-white">Email Support</h3>
                  <a href="mailto:support@healymate.com" className="text-[var(--color-primary-muted)] hover:text-primary dark:hover:text-accent transition-colors">support@healymate.com</a>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-primary/10 dark:bg-accent/20 flex items-center justify-center text-xl shrink-0">🏢</div>
                <div>
                  <h3 className="font-semibold text-primary dark:text-white">Press & Partnerships</h3>
                  <a href="mailto:partners@healymate.com" className="text-[var(--color-primary-muted)] hover:text-primary dark:hover:text-accent transition-colors">partners@healymate.com</a>
                </div>
              </div>
            </div>
          </div>
          
          {/* Contact Form */}
          <div className="glass p-8 rounded-3xl border border-primary/10 dark:border-white/10 shadow-xl">
            <form className="space-y-5">
              <div>
                <label htmlFor="name" className="block text-sm font-medium mb-1.5 text-primary dark:text-white">Full name</label>
                <input id="name" type="text" className="w-full px-4 py-3 rounded-xl border border-primary/20 dark:border-white/20 bg-white/60 dark:bg-white/5 focus:outline-none focus:border-primary dark:focus:border-accent transition-colors" placeholder="Jane Doe" required />
              </div>
              <div>
                <label htmlFor="email" className="block text-sm font-medium mb-1.5 text-primary dark:text-white">Email address</label>
                <input id="email" type="email" className="w-full px-4 py-3 rounded-xl border border-primary/20 dark:border-white/20 bg-white/60 dark:bg-white/5 focus:outline-none focus:border-primary dark:focus:border-accent transition-colors" placeholder="jane@example.com" required />
              </div>
              <div>
                <label htmlFor="subject" className="block text-sm font-medium mb-1.5 text-primary dark:text-white">Subject</label>
                <select id="subject" className="w-full px-4 py-3 rounded-xl border border-primary/20 dark:border-white/20 bg-white/60 dark:bg-[#2A2A2A] focus:outline-none focus:border-primary dark:focus:border-accent transition-colors" required>
                  <option value="support">Technical Support</option>
                  <option value="billing">Billing Inquiry</option>
                  <option value="privacy">Privacy / GDPR</option>
                  <option value="partnership">Partnership</option>
                </select>
              </div>
              <div>
                <label htmlFor="message" className="block text-sm font-medium mb-1.5 text-primary dark:text-white">Message</label>
                <textarea id="message" rows={4} className="w-full px-4 py-3 rounded-xl border border-primary/20 dark:border-white/20 bg-white/60 dark:bg-white/5 focus:outline-none focus:border-primary dark:focus:border-accent transition-colors" placeholder="How can we help?" required></textarea>
              </div>
              <button type="submit" className="w-full py-3 rounded-xl bg-primary text-accent font-semibold hover:bg-primary-light transition-all shadow-sm">
                Send Message
              </button>
            </form>
          </div>
        </div>
      </section>
      
      {/* ── FAQ ── */}
      <section className="py-16 px-6 max-w-3xl mx-auto">
        <h2 className="font-display text-3xl font-bold mb-8 text-center text-primary dark:text-white">Frequently Asked Questions</h2>
        <div className="space-y-4">
          {[
            { q: "Is my data completely private?", a: "Yes. All journal entries are client-side encrypted using AES-256-GCM. We literally cannot read them." },
            { q: "Can I export my data?", a: "Absolutely. You can request a full JSON/Markdown export from your Account Settings anytime." },
            { q: "Are the AI Counsellors humans?", a: "No, they are highly advanced Language Models specifically trained in therapeutic frameworks capable of empathetic conversation, but they are not a replacement for human therapists." }
          ].map((faq, i) => (
            <div key={i} className="p-6 rounded-2xl bg-white/60 dark:bg-white/5 border border-primary/10 dark:border-white/10">
              <h3 className="font-semibold text-lg mb-2 text-primary dark:text-accent">{faq.q}</h3>
              <p className="text-[var(--color-primary-muted)]">{faq.a}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

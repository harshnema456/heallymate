import Link from 'next/link';

export const metadata = {
  title: 'Privacy Policy | HealyMate',
  description: 'Read the HealyMate privacy policy to understand how your data is protected and used.',
};

export default function PrivacyPolicyPage() {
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
            <Link href="/contact" className="hover:text-primary dark:hover:text-accent transition-colors">Contact</Link>
            <Link href="/privacy-policy" className="text-primary dark:text-accent font-semibold flex items-center gap-2">Privacy</Link>
          </nav>
          <div className="flex items-center gap-3">
            <Link href="/login" className="text-sm font-medium px-4 py-2 rounded-xl border border-primary/30 hover:border-primary transition-all dark:border-accent/30 dark:hover:border-accent">Log in</Link>
            <Link href="/register" className="hidden sm:inline-block text-sm font-semibold px-4 py-2 rounded-xl bg-primary text-accent hover:bg-primary-light transition-all">Get Started</Link>
          </div>
        </div>
      </header>

      <section className="pt-32 pb-16 px-6 max-w-4xl mx-auto animate-slide-up">
        <h1 className="font-display text-4xl md:text-5xl font-bold mb-6 text-primary dark:text-accent">
          Privacy Policy
        </h1>
        <p className="text-lg text-[var(--color-primary-muted)] mb-12 border-b border-primary/10 dark:border-white/10 pb-8">
          Last updated: October 2026. <br />
          At HealyMate, our core belief is that privacy is a fundamental human right.
        </p>

        <div className="space-y-12 text-[var(--color-primary-muted)]">
          <section>
            <h2 className="text-2xl font-bold mb-4 text-primary dark:text-white">1. Data Collected</h2>
            <p className="mb-4">
              We collect minimal information required to provide our service:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li><strong>Account Information:</strong> Name, Email, and securely hashed passwords.</li>
              <li><strong>Journal Entries:</strong> All written input is processed. However, journals are encrypted locally with AES-256-GCM.</li>
              <li><strong>AI Sessions:</strong> Messages sent to our AI are logged securely for context and deleted depending on your retention settings.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4 text-primary dark:text-white">2. How Data is Used</h2>
            <p className="mb-4">
              Your data is exclusively used to improve your mental wellness experience:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>To provide contextual and personalized coping mechanisms.</li>
              <li>To analyze long-term mood sentiment via our internal microservice (not shared externally).</li>
              <li>To detect severe crisis patterns (suicidality/self-harm) and appropriately route emergency coping resources.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4 text-primary dark:text-white">3. Encryption and Storage Practices</h2>
            <p className="mb-4">
              We operate under HIPAA-aligned storage procedures. All text data saved to the database is encrypted using AES-256-GCM at the point of origin. Decryption keys are stored safely utilizing secure vault methodologies. Data in transit is strictly encrypted using TLS 1.3 protocols. No human ever reads your journal.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4 text-primary dark:text-white">4. User Rights (Export & Deletion)</h2>
            <p className="mb-4">
              Compliant with GDPR (Article 20) and CCPA, you retain 100% ownership of your data:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li><strong>Export:</strong> Download a full machine-readable JSON or Markdown dump of your data via Settings.</li>
              <li><strong>Deletion:</strong> You may instantly soft-delete your data. After a 30-day grace period, all data is permanently and irrecoverably hard-deleted.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4 text-primary dark:text-white">5. Cookie Policy</h2>
            <p className="mb-4">
              We only use essential `HttpOnly` `Secure` cookies to maintain your login session. We do NOT use third-party tracking cookies or advertising pixels on the platform.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4 text-primary dark:text-white">6. Contact Information</h2>
            <p className="mb-4">
              For any specific Data Subject Access Requests (DSAR), privacy inquiries, or deletion enforcement, contact our Data Protection Officer at: <br/>
              <a href="mailto:privacy@healymate.com" className="text-primary dark:text-accent hover:underline">privacy@healymate.com</a>
            </p>
          </section>
        </div>
      </section>
    </div>
  );
}

import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Providers } from '@/components/Providers';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'HealyMate — Your Mental Wellness Companion',
    template: '%s | HealyMate',
  },
  description:
    'HealyMate is a private mental wellness platform with AI-powered journaling, coping tools, and compassionate AI counsellors — always there when you need support.',
  keywords: ['mental wellness', 'journaling', 'AI counsellor', 'coping strategies', 'mental health'],
  authors: [{ name: 'HealyMate' }],
  openGraph: {
    title: 'HealyMate — Your Mental Wellness Companion',
    description: 'Private, AI-powered mental wellness support.',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased bg-navy-deep text-text-primary`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}

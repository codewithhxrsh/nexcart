import type { Metadata } from 'next';
import { Space_Grotesk, Manrope, Instrument_Serif } from 'next/font/google';
import './globals.css';
import SupabaseInit from '../components/SupabaseInit';

const display = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
});

const body = Manrope({
  subsets: ['latin'],
  variable: '--font-body',
  display: 'swap',
});

const serifAccent = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  style: 'italic',
  variable: '--font-serif-accent',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'NexCart AI | Production-Grade AI E-Commerce Platform',
  description: 'Modern, high-performance E-Commerce platform with AI recommendations, intelligent search assistant, dynamic pricing & Stripe payments.',
  keywords: ['E-Commerce', 'Next.js 14', 'AI Shopping', 'OpenAI', 'Stripe', 'TypeScript', 'Tailwind CSS'],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`dark ${display.variable} ${body.variable} ${serifAccent.variable}`}>
      <body className="min-h-screen bg-background text-foreground antialiased selection:bg-brand-500 selection:text-white">
        <SupabaseInit />
        {children}
      </body>
    </html>
  );
}

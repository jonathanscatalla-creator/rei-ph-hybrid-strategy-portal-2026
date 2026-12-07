import type { Metadata } from 'next';
import { Barlow, Inter } from 'next/font/google';
import { WorkshopProvider } from '@/context/WorkshopContext';
import './globals.css';

const barlow = Barlow({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
  variable: '--font-barlow',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'REI Philippines — Hybrid Strategy Workshop Portal',
  description:
    'REI PH Steering Committee Pre-Strategy Planning Session (December 9, 2026) — Hybrid Facilitation & Participant Portal.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${barlow.variable} ${inter.variable}`}>
      <body className="font-sans bg-cream text-navy min-h-screen antialiased selection:bg-eco-teal/20 selection:text-navy">
        <WorkshopProvider>{children}</WorkshopProvider>
      </body>
    </html>
  );
}

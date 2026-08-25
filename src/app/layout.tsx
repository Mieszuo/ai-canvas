import type { Metadata } from 'next';
import './globals.css';
import 'katex/dist/katex.min.css';
import '@tldraw/tldraw/tldraw.css';

export const metadata: Metadata = {
  title: 'AI Canvas — Inteligentna Tablica Edukacyjna',
  description: 'Wektorowa tablica z asystentem AI weryfikującym tok myślenia w czasie rzeczywistym',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pl">
      <body className="antialiased min-h-screen bg-slate-50 text-slate-900">
        {children}
      </body>
    </html>
  );
}

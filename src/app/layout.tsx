import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'مدقق البيانات اليدوي | فحص وتنظيف ملفات Excel و CSV',
  description:
    'أداة مكتبية عربية لفحص وتنظيف جداول Excel و CSV يدوياً بدون تعديل تلقائي، مع قواعد Regex لكل عمود وحل التكرارات وتطابق المعرّفات.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-slate-50 text-slate-900">{children}</body>
    </html>
  );
}

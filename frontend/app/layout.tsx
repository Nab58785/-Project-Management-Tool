import './globals.css';
import type { Metadata } from 'next';
import Link from 'next/link';
import Header from '@/components/Header';

export const metadata: Metadata = {
  title: 'KanbanFlow | Collaborative Project Workspace',
  description: 'A modern real-time collaborative project management platform powered by Next.js & FastAPI',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap" rel="stylesheet" />
      </head>
      <body className="bg-background text-foreground min-h-screen font-sans antialiased selection:bg-indigo-500 selection:text-white flex flex-col">
        {/* Global Navigation Header */}
        <Header />

        {/* Main Application Container */}
        <main className="flex-1">
          {children}
        </main>
      </body>
    </html>
  );
}


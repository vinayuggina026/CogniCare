'use client';

import { useState, useEffect } from 'react';
import type { Metadata } from 'next';
import './globals.css';
import { cn } from '@/lib/utils';
import { Toaster } from '@/components/ui/toaster';
import { AssessmentProvider } from '@/contexts/assessment-context';
import SplashScreen from '@/components/splash-screen';

// export const metadata: Metadata = {
//   title: 'CogniCare',
//   description: 'An AI-powered tool for early dementia detection.',
// };

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);
    }, 2000); // Show splash screen for 2 seconds

    return () => clearTimeout(timer);
  }, []);

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <title>CogniCare</title>
        <meta name="description" content="An AI-powered tool for early dementia detection." />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body className={cn('font-body antialiased min-h-screen')}>
        {loading ? (
          <SplashScreen />
        ) : (
          <AssessmentProvider>
            {children}
            <Toaster />
          </AssessmentProvider>
        )}
      </body>
    </html>
  );
}

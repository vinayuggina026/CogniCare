'use client';

import { AppLogo } from '@/components/icons';
import { cn } from '@/lib/utils';
import { useEffect, useState } from 'react';

export default function SplashScreen() {
  const [isFadingOut, setIsFadingOut] = useState(false);

  useEffect(() => {
    const fadeTimer = setTimeout(() => {
      setIsFadingOut(true);
    }, 1500); // Start fading out 500ms before it's removed

    return () => clearTimeout(fadeTimer);
  }, []);


  return (
    <div className={cn(
      "flex flex-col items-center justify-center min-h-screen bg-background transition-opacity duration-500",
      isFadingOut && "animate-fade-out"
      )}>
      <div className="flex items-center gap-4">
        <AppLogo className="w-16 h-16 text-primary" />
        <span className="text-4xl font-bold font-headline text-foreground">
          CogniCare
        </span>
      </div>
      <p className="mt-4 text-lg text-muted-foreground">
        Loading your assessment...
      </p>
    </div>
  );
}

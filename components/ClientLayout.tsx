'use client';

import { AnimatePresence } from 'framer-motion';
import { usePathname } from 'next/navigation';
import { ReactNode, useEffect, useState, useRef } from 'react';

interface ClientLayoutProps {
  children: ReactNode;
}

export default function ClientLayout({ children }: ClientLayoutProps) {
  const pathname = usePathname();
  const [isReady, setIsReady] = useState(false);
  const previousPathname = useRef(pathname);

  useEffect(() => {
    setIsReady(true);
  }, []);

  useEffect(() => {
    // Play swipe sound when pathname changes (but not on initial load)
    if (isReady && previousPathname.current !== pathname) {
      try {
        const audio = new Audio('/swipe.mp3');
        audio.volume = 0.3;
        audio.play().catch(() => {});
      } catch (error) {
        console.log('Could not play swipe sound');
      }
    }
    previousPathname.current = pathname;
  }, [pathname, isReady]);

  if (!isReady) {
    return <div>{children}</div>;
  }

  return (
    <AnimatePresence mode="wait" initial={false}>
      <div key={pathname}>
        {children}
      </div>
    </AnimatePresence>
  );
}
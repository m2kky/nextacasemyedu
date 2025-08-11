'use client';

import { useButtonSound } from '../hooks/useButtonSound';

export function ButtonSoundProvider({ children }: { children: React.ReactNode }) {
  useButtonSound();
  return <>{children}</>;
}
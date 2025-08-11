'use client';

import { useEffect } from 'react';

export const useButtonSound = () => {
  useEffect(() => {
    const audio = new Audio('/press.mp3');
    audio.preload = 'auto';

    const handleClick = (e: Event) => {
      const target = e.target as HTMLElement;
      if (target.tagName === 'BUTTON' || target.closest('button')) {
        audio.currentTime = 0;
        audio.play().catch(() => {});
      }
    };

    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, []);
};
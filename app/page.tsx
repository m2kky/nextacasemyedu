'use client';

import Hero from '../components/Hero';
import SocialIcons from '../components/SocialIcons';
import PageTransition from '../components/PageTransition';
import VoiceIntro from '../components/VoiceIntro';
import { useEffect } from 'react';

export default function Home() {
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, []);

  return (
    <PageTransition>
      <VoiceIntro />
      <div className="relative h-screen overflow-hidden">
        <Hero />
        <div className="absolute left-4 sm:left-8 top-1/2 transform -translate-y-1/2 z-20 hidden sm:block">
          <SocialIcons layout="vertical" />
        </div>
        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 z-20 block sm:hidden">
          <SocialIcons layout="horizontal" />
        </div>
      </div>
    </PageTransition>
  );
}

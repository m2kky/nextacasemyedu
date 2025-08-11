'use client';

import { useEffect } from 'react';
import AOS from 'aos';
import 'aos/dist/aos.css';
import FuturisticSphere from './FuturisticSphere';

export default function InspiredHero() {
  useEffect(() => {
    AOS.init({
      duration: 2000,
      once: true,
    });
  }, []);

  return (
    <div className="relative w-full h-screen overflow-hidden bg-black">
      <FuturisticSphere />
      <div className="relative z-10 flex flex-col items-center justify-center h-full text-white">
        <div className="text-center" data-aos="fade-up">
          <h1 className="text-6xl md:text-8xl font-extrabold tracking-tighter mb-4">
            NEXT ACADEMY
          </h1>
          <p className="text-xl md:text-2xl text-cyan-400 font-light">
            Creative Technologist & Developer
          </p>
        </div>
      </div>
    </div>
  );
}

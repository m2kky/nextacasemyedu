'use client';

import { useEffect, useRef } from 'react';

export default function CinematicHero() {
  const cubeRef = useRef<HTMLDivElement>(null);
  const mouseRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current.x = (e.clientX / window.innerWidth - 0.5) * 20;
      mouseRef.current.y = (e.clientY / window.innerHeight - 0.5) * 20;
      
      if (cubeRef.current) {
        cubeRef.current.style.transform = `
          translate3d(${mouseRef.current.x}px, ${mouseRef.current.y}px, 0)
          rotateX(${mouseRef.current.y * 0.1}deg)
          rotateY(${mouseRef.current.x * 0.1}deg)
        `;
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return (
    <div className="relative w-full h-screen overflow-hidden bg-gradient-to-br from-gray-900 via-purple-900 to-violet-900">
      {/* Animated Background */}
      <div className="absolute inset-0 opacity-30">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-500 rounded-full mix-blend-multiply filter blur-xl animate-pulse"></div>
        <div className="absolute top-3/4 right-1/4 w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl animate-pulse" style={{animationDelay: '2s'}}></div>
      </div>

      {/* 3D Cube */}
      <div className="absolute inset-0 flex items-center justify-center perspective-1000">
        <div 
          ref={cubeRef}
          className="relative w-32 h-32 transform-gpu transition-transform duration-100 ease-out"
          style={{
            transformStyle: 'preserve-3d',
            animation: 'rotate 20s linear infinite'
          }}
        >
          {/* Cube faces */}
          <div className="absolute inset-0 bg-gradient-to-br from-cyan-400 to-purple-600 opacity-80 shadow-2xl shadow-cyan-500/50" style={{transform: 'rotateY(0deg) translateZ(64px)'}}></div>
          <div className="absolute inset-0 bg-gradient-to-br from-purple-400 to-pink-600 opacity-80 shadow-2xl shadow-purple-500/50" style={{transform: 'rotateY(90deg) translateZ(64px)'}}></div>
          <div className="absolute inset-0 bg-gradient-to-br from-pink-400 to-cyan-600 opacity-80 shadow-2xl shadow-pink-500/50" style={{transform: 'rotateY(180deg) translateZ(64px)'}}></div>
          <div className="absolute inset-0 bg-gradient-to-br from-cyan-400 to-purple-600 opacity-80 shadow-2xl shadow-cyan-500/50" style={{transform: 'rotateY(-90deg) translateZ(64px)'}}></div>
          <div className="absolute inset-0 bg-gradient-to-br from-purple-400 to-pink-600 opacity-80 shadow-2xl shadow-purple-500/50" style={{transform: 'rotateX(90deg) translateZ(64px)'}}></div>
          <div className="absolute inset-0 bg-gradient-to-br from-pink-400 to-cyan-600 opacity-80 shadow-2xl shadow-pink-500/50" style={{transform: 'rotateX(-90deg) translateZ(64px)'}}></div>
        </div>
      </div>

      {/* Hero Text */}
      <div className="absolute inset-0 flex items-center justify-center z-10">
        <div className="text-center text-white px-8 max-w-4xl">
          <h1 className="text-6xl md:text-8xl font-bold mb-6 bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent animate-pulse">
            Transform Your Ideas Into Impact
          </h1>
          <p className="text-xl md:text-2xl mb-8 text-gray-300">
            At Next Academy, we build thriving businesses.
          </p>
          <button 
            onClick={() => console.log('Start Your Journey clicked')}
            className="px-8 py-4 bg-gradient-to-r from-cyan-500 to-purple-600 rounded-full text-lg font-semibold hover:scale-105 transition-all duration-300 shadow-lg shadow-cyan-500/25 hover:shadow-cyan-500/50"
          >
            Start Your Journey
          </button>
        </div>
      </div>

      <style jsx>{`
        .perspective-1000 {
          perspective: 1000px;
        }
        @keyframes rotate {
          from { transform: rotateX(0deg) rotateY(0deg); }
          to { transform: rotateX(360deg) rotateY(360deg); }
        }
      `}</style>
    </div>
  );
}
// TeamSection.tsx - Vertical scroll-snap slider for team members with navigation
'use client';

import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import TeamSlide from './TeamSlide';
import { teamMembers } from '../data/teamMembers';

export default function TeamSection() {
  const [activeSlide, setActiveSlide] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  // Navigation functions
  const goToSlide = (index: number) => {
    if (containerRef.current) {
      const slideHeight = window.innerHeight;
      containerRef.current.scrollTo({
        top: index * slideHeight,
        behavior: 'smooth'
      });
    }
  };

  const nextSlide = () => {
    const next = (activeSlide + 1) % teamMembers.length;
    goToSlide(next);
  };

  const prevSlide = () => {
    const prev = activeSlide === 0 ? teamMembers.length - 1 : activeSlide - 1;
    goToSlide(prev);
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
        e.preventDefault();
        nextSlide();
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
        e.preventDefault();
        prevSlide();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeSlide]);

  // Track active slide on scroll
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleScroll = () => {
      const scrollTop = container.scrollTop;
      const slideHeight = window.innerHeight;
      const currentSlide = Math.round(scrollTop / slideHeight);
      setActiveSlide(currentSlide);
    };

    container.addEventListener('scroll', handleScroll);
    return () => container.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <section className="relative" aria-label="Meet Our Team">
      {/* Section Header */}
      <motion.div 
        initial={{ opacity: 0, y: 50 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="relative z-20 py-20 text-center"
      >
        <h2 className="text-5xl md:text-6xl lg:text-7xl font-bold mb-6 bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
          Meet Our Team
        </h2>
        <p className="text-xl md:text-2xl text-gray-300 max-w-3xl mx-auto px-8">
          Behind every successful entrepreneur is a team of dedicated experts.
        </p>
      </motion.div>

      {/* Slides Container */}
      <div 
        ref={containerRef}
        className="h-screen overflow-y-auto snap-y snap-mandatory"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        role="tablist"
        aria-label="Team member slides"
      >
        <style jsx>{`
          div::-webkit-scrollbar {
            display: none;
          }
        `}</style>
        
        {teamMembers.map((member, index) => (
          <TeamSlide 
            key={member.id}
            member={member}
            isActive={activeSlide === index}
          />
        ))}
      </div>

      {/* Navigation Controls */}
      <div className="fixed right-8 top-1/2 -translate-y-1/2 z-30 flex flex-col gap-4">
        <button
          onClick={prevSlide}
          className="w-12 h-12 bg-white/10 backdrop-blur-md border border-white/20 rounded-full flex items-center justify-center text-white hover:bg-white/20 transition-all duration-300 group"
          aria-label="Previous team member"
        >
          <svg className="w-5 h-5 transform group-hover:-translate-y-0.5 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
          </svg>
        </button>
        
        <button
          onClick={nextSlide}
          className="w-12 h-12 bg-white/10 backdrop-blur-md border border-white/20 rounded-full flex items-center justify-center text-white hover:bg-white/20 transition-all duration-300 group"
          aria-label="Next team member"
        >
          <svg className="w-5 h-5 transform group-hover:translate-y-0.5 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>
      </div>

      {/* Slide Indicators */}
      <div className="fixed left-8 top-1/2 -translate-y-1/2 z-30 flex flex-col gap-3">
        {teamMembers.map((_, index) => (
          <button
            key={index}
            onClick={() => goToSlide(index)}
            className={`w-2 h-8 rounded-full transition-all duration-300 ${
              activeSlide === index 
                ? 'bg-gradient-to-b from-cyan-400 to-purple-400' 
                : 'bg-white/30 hover:bg-white/50'
            }`}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>
    </section>
  );
}
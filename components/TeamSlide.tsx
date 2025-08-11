// TeamSlide.tsx - Individual team member slide with lazy loading and animations
'use client';

import { motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { TeamMember } from '../types/team';

interface TeamSlideProps {
  member: TeamMember;
  isActive: boolean;
}

export default function TeamSlide({ member, isActive }: TeamSlideProps) {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const slideRef = useRef<HTMLDivElement>(null);

  // Intersection Observer for viewport detection
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsInView(entry.isIntersecting);
      },
      { threshold: 0.5 }
    );

    if (slideRef.current) {
      observer.observe(slideRef.current);
    }

    return () => observer.disconnect();
  }, []);

  const textVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { duration: 0.8, ease: [0.25, 0.46, 0.45, 0.94] }
    }
  };

  return (
    <div 
      ref={slideRef}
      className="relative h-screen w-full flex items-center justify-center snap-start"
      role="tabpanel"
      aria-labelledby={`team-member-${member.id}`}
    >
      {/* Background Image with Parallax Effect */}
      <div className="absolute inset-0 overflow-hidden">
        <div 
          className={`absolute inset-0 bg-cover bg-center transition-transform duration-700 ${
            isActive ? 'scale-105' : 'scale-100'
          }`}
          style={{
            backgroundImage: imageLoaded 
              ? `linear-gradient(rgba(0,0,0,0.6), rgba(0,0,0,0.6)), url(${member.image})`
              : 'linear-gradient(rgba(0,0,0,0.8), rgba(0,0,0,0.8))'
          }}
        />
        
        {/* Lazy load image */}
        <img
          src={member.image}
          alt={member.alt}
          loading="lazy"
          className="hidden"
          onLoad={() => setImageLoaded(true)}
        />
      </div>

      {/* Content */}
      <motion.div 
        className="relative z-10 text-center text-white px-8 max-w-4xl"
        initial="hidden"
        animate={isInView ? "visible" : "hidden"}
        variants={{
          visible: {
            transition: {
              staggerChildren: 0.2
            }
          }
        }}
      >
        <motion.p 
          variants={textVariants}
          className="text-sm md:text-base uppercase tracking-widest text-cyan-300 mb-4 font-medium"
        >
          {member.role}
        </motion.p>
        
        <motion.h2 
          variants={textVariants}
          className="text-4xl md:text-6xl lg:text-7xl font-bold mb-8 bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent"
          id={`team-member-${member.id}`}
        >
          {member.name}
        </motion.h2>
        
        <motion.blockquote 
          variants={textVariants}
          className="text-lg md:text-xl lg:text-2xl text-gray-300 leading-relaxed italic"
        >
          "{member.quote}"
        </motion.blockquote>
      </motion.div>
    </div>
  );
}
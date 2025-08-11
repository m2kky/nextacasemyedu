// app/about/page.tsx - Complete AboutPage with hero, info cards, and team section
'use client';

import { motion } from 'framer-motion';
import { useEffect, useRef } from 'react';
import ThreeBackground from '../../components/ThreeBackground';
import Interactive3DParallax from '../../components/Interactive3DParallax';
import TeamSection from '../../components/TeamSection';
import PageTransition from '../../components/PageTransition';

export default function AboutPage() {
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.play();
    }
  }, []);

  const fadeInUp = {
    hidden: { opacity: 0, y: 60 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { duration: 0.8, ease: [0.25, 0.46, 0.45, 0.94] }
    }
  };

  const staggerContainer = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: 0.2
      }
    }
  };

  return (
    <PageTransition>
      <div className="relative bg-black text-white overflow-x-hidden">
        {/* Three.js Background */}
        <ThreeBackground />
        
        {/* Interactive 3D Parallax Layer */}
        <Interactive3DParallax />
      
      {/* Hero Section */}
      <section className="relative z-20 min-h-screen flex items-center justify-center px-8">
        <motion.div 
          initial="hidden"
          animate="visible"
          variants={staggerContainer}
          className="text-center max-w-6xl mx-auto"
        >
          <motion.h1 
            variants={fadeInUp}
            className="text-5xl md:text-7xl lg:text-8xl font-bold mb-6 bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent leading-tight"
          >
            Building Real Entrepreneurs
          </motion.h1>
          
          <motion.div 
            variants={fadeInUp}
            className="w-24 h-1 bg-gradient-to-r from-cyan-500 to-purple-600 mx-auto mb-8"
          />
          
          <motion.p 
            variants={fadeInUp}
            className="text-xl md:text-2xl text-gray-300 max-w-3xl mx-auto leading-relaxed"
          >
            At Next Academy, we transform visionary ideas into sustainable businesses through expert guidance, practical tools, and unwavering support.
          </motion.p>
        </motion.div>
      </section>

      {/* Info Cards Section */}
      <section className="relative z-20 py-20 px-8">
        <motion.div 
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={staggerContainer}
          className="max-w-6xl mx-auto"
        >
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            
            {/* About Us Card */}
            <motion.div 
              variants={fadeInUp}
              className="bg-white/10 backdrop-blur-md rounded-2xl p-8 border border-white/20 hover:bg-white/15 hover:border-white/30 transition-all duration-500 group"
            >
              <div className="text-4xl mb-6 group-hover:scale-110 transition-transform duration-300">
                🎯
              </div>
              <h2 className="text-2xl font-bold mb-4 text-cyan-400">
                About Us
              </h2>
              <p className="text-gray-300 leading-relaxed">
                Next Academy isn't just a training academy—it's an incubator for ideas and ambitions. We provide the comprehensive ecosystem entrepreneurs need to transform concepts into thriving, sustainable businesses.
              </p>
            </motion.div>

            {/* Founder Card */}
            <motion.div 
              variants={fadeInUp}
              className="bg-white/10 backdrop-blur-md rounded-2xl p-8 border border-white/20 hover:bg-white/15 hover:border-white/30 transition-all duration-500 group"
            >
              <div className="text-4xl mb-6 group-hover:scale-110 transition-transform duration-300">
                👨‍💼
              </div>
              <h2 className="text-2xl font-bold mb-4 text-cyan-400">
                Dr. Qandil
              </h2>
              <div className="space-y-3 text-gray-300">
                <p className="font-semibold text-purple-300">
                  Business Development Expert
                </p>
                <p>✅ 15+ years in project development</p>
                <p>✅ Multi-sector specialist</p>
                <p>✅ Sustainable business model expert</p>
              </div>
            </motion.div>

            {/* Team Summary Card */}
            <motion.div 
              variants={fadeInUp}
              className="bg-white/10 backdrop-blur-md rounded-2xl p-8 border border-white/20 hover:bg-white/15 hover:border-white/30 transition-all duration-500 group md:col-span-2 lg:col-span-1"
            >
              <div className="text-4xl mb-6 group-hover:scale-110 transition-transform duration-300">
                👥
              </div>
              <h2 className="text-2xl font-bold mb-4 text-cyan-400">
                Our Expertise
              </h2>
              <div className="space-y-4">
                <div className="bg-black/20 rounded-lg p-4 hover:bg-black/30 transition-colors">
                  <h3 className="font-bold text-purple-300">Strategic Consulting</h3>
                  <p className="text-sm text-gray-400">Business development & growth strategies</p>
                </div>
                <div className="bg-black/20 rounded-lg p-4 hover:bg-black/30 transition-colors">
                  <h3 className="font-bold text-purple-300">Expert Training</h3>
                  <p className="text-sm text-gray-400">Comprehensive entrepreneurship programs</p>
                </div>
              </div>
            </motion.div>

          </div>
        </motion.div>
      </section>

      {/* Team Section */}
      <TeamSection />
      
      {/* Background Audio */}
      <audio ref={audioRef} loop>
        <source src="/about.mp3" type="audio/mpeg" />
      </audio>
      </div>
    </PageTransition>
  );
}
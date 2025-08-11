'use client';

import { useState, useEffect, useRef } from 'react';

export default function VoiceIntro() {
  const [showIntro, setShowIntro] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showHologram, setShowHologram] = useState(false);
  const [isEnding, setIsEnding] = useState(false);
  const [showSkip, setShowSkip] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  // Disable navbar during intro
  useEffect(() => {
    if (showIntro) {
      document.body.style.pointerEvents = 'none';
      const introElement = document.querySelector('[data-voice-intro]');
      if (introElement) {
        (introElement as HTMLElement).style.pointerEvents = 'auto';
      }
    } else {
      document.body.style.pointerEvents = 'auto';
    }
    
    return () => {
      document.body.style.pointerEvents = 'auto';
    };
  }, [showIntro]);

  const startIntro = () => {
    setShowHologram(true);
    setIsPlaying(true);
    
    if (audioRef.current) {
      audioRef.current.play();
      
      // Show skip button after 4 seconds
      setTimeout(() => {
        setShowSkip(true);
      }, 4000);
    }
  };

  const skipIntro = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setIsEnding(true);
    setShowHologram(false);
    setShowSkip(false);
    
    document.body.classList.add('page-reveal');
    
    setTimeout(() => {
      setShowIntro(false);
      setIsPlaying(false);
    }, 1000);
  };

  useEffect(() => {
    const audio = audioRef.current;
    if (audio) {
      const handleEnded = () => {
        setIsEnding(true);
        setShowHologram(false);
        
        // Add page reveal animation
        document.body.classList.add('page-reveal');
        
        setTimeout(() => {
          setShowIntro(false);
          setIsPlaying(false);
        }, 1000);
      };
      
      audio.addEventListener('ended', handleEnded);
      return () => audio.removeEventListener('ended', handleEnded);
    }
  }, []);

  if (!showIntro) return null;

  return (
    <div data-voice-intro className={`fixed inset-0 z-50 transition-all duration-1000 ${showIntro && !isEnding ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
      {/* Blur Overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-black/60 via-gray-900/50 to-black/60 backdrop-blur-xl" />
      
      {/* Start Button */}
      {!isPlaying && (
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-white mb-2">Welcome</h1>
            <p className="text-gray-300 text-lg">Experience our AI voice introduction</p>
          </div>
          <button
            onClick={startIntro}
            className="group relative overflow-hidden px-12 py-4 bg-black/20 backdrop-blur-sm border border-white/20 rounded-xl text-white font-semibold text-xl hover:scale-105 transition-all duration-300 hover:bg-white/10"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-blue-600/20 to-purple-600/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <span className="relative flex items-center gap-3">
              🎤 START EXPERIENCE
            </span>
          </button>
        </div>
      )}

      {/* Voice Playing Effect */}
      {showHologram && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            {/* Voice Visualizer */}
            <div className="flex items-center justify-center space-x-4 mb-8">
              {[...Array(5)].map((_, i) => (
                <div
                  key={i}
                  className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-500 to-purple-400 animate-pulse shadow-lg"
                  style={{
                    animationDelay: `${i * 0.2}s`,
                    animationDuration: '1s',
                    boxShadow: '0 0 20px rgba(147, 51, 234, 0.6)'
                  }}
                />
              ))}
            </div>
            
            {/* Status Text */}
            <div className="text-white">
              <div className="text-2xl font-semibold mb-2 animate-pulse">
                Loading...
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Skip Button */}
      {showSkip && (
        <div className="absolute top-8 right-8">
          <button
            onClick={skipIntro}
            className="px-6 py-2 bg-black/30 backdrop-blur-sm border border-white/20 rounded-lg text-white text-sm hover:bg-white/10 transition-all duration-300"
          >
            Skip →
          </button>
        </div>
      )}

      {/* Audio Element */}
      <audio ref={audioRef} preload="auto">
        <source src="/intro.mp3" type="audio/mpeg" />
      </audio>
    </div>
  );
}
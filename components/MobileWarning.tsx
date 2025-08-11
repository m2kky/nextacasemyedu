'use client';

import { useState, useEffect } from 'react';
import { Monitor, Smartphone } from 'lucide-react';

export default function MobileWarning() {
  const [showWarning, setShowWarning] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      const isMobile = window.innerWidth < 768;
      const hasSeenWarning = localStorage.getItem('mobileWarningDismissed');
      
      if (isMobile && !hasSeenWarning && !dismissed) {
        setShowWarning(true);
      }
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    
    return () => window.removeEventListener('resize', checkMobile);
  }, [dismissed]);

  const handleContinue = () => {
    setShowWarning(false);
    setDismissed(true);
  };

  const handleUnderstood = () => {
    setShowWarning(false);
    setDismissed(true);
    localStorage.setItem('mobileWarningDismissed', 'true');
  };

  if (!showWarning) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[9999] flex items-center justify-center p-4">
      <div className="bg-gradient-to-br from-gray-900 to-black border border-white/20 rounded-3xl p-8 max-w-md w-full text-center shadow-2xl">
        <div className="flex justify-center mb-6">
          <div className="relative">
            <Monitor className="w-16 h-16 text-cyan-400" />
            <Smartphone className="w-8 h-8 text-red-400 absolute -bottom-2 -right-2" />
          </div>
        </div>
        
        <h2 className="text-2xl font-bold text-white mb-4 font-lora">
          Better Experience Awaits!
        </h2>
        
        <p className="text-gray-300 mb-8 leading-relaxed font-nunito">
          For better use and view, we recommend using desktop view or opening it from desktop for the full Next Academy experience.
        </p>
        
        <div className="space-y-3">
          <button
            onClick={handleUnderstood}
            className="w-full py-3 px-6 bg-gradient-to-r from-cyan-500 to-purple-600 rounded-xl text-white font-semibold hover:scale-105 transition-transform duration-300 shadow-lg"
          >
            Understood
          </button>
          
          <button
            onClick={handleContinue}
            className="w-full py-3 px-6 border border-white/30 rounded-xl text-gray-300 hover:text-white hover:border-white/50 transition-colors duration-300"
          >
            Continue Anyway
          </button>
        </div>
      </div>
    </div>
  );
}
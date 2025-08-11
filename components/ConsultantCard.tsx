'use client';

import { motion } from 'framer-motion';
import { Consultant } from '../data/consultantsData';
import { useStats } from '../hooks/useStats';
import { Users } from 'lucide-react';

interface ConsultantCardProps {
  consultant: Consultant;
  index: number;
  onBookClick: (consultant: Consultant) => void;
}

export default function ConsultantCard({ consultant, index, onBookClick }: ConsultantCardProps) {
  const { stats } = useStats();
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: index * 0.1 }}
      whileHover={{ y: -5, scale: 1.02 }}
      className="relative group cursor-pointer"
    >
      <div className="h-full p-6 backdrop-blur-md bg-white/10 border border-white/20 rounded-2xl shadow-2xl hover:bg-white/15 transition-all duration-300">
        {/* Consultant Image */}
        <div className="flex justify-center mb-6">
          <div className="relative w-24 h-24 rounded-full overflow-hidden border-4 border-cyan-400/50">
            <div 
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: `url(${consultant.image})` }}
            />
          </div>
        </div>

        {/* Consultant Info */}
        <div className="text-center mb-6">
          <h3 className="text-xl font-bold text-white mb-2">{consultant.name}</h3>
          <p className="text-cyan-400 font-semibold mb-3">{consultant.specialization}</p>
          <p className="text-gray-300 text-sm leading-relaxed">{consultant.bio}</p>
        </div>

        {/* Expertise Tags */}
        <div className="flex flex-wrap gap-2 justify-center mb-6">
          {consultant.expertise.slice(0, 2).map((skill, idx) => (
            <span 
              key={idx}
              className="px-3 py-1 text-xs bg-white/10 text-gray-300 rounded-full backdrop-blur-sm"
            >
              {skill}
            </span>
          ))}
        </div>

        {/* Price & Duration */}
        <div className="text-center mb-4">
          <div className="flex items-center justify-center gap-2 text-white">
            <span className="text-lg font-semibold">{consultant.duration}</span>
            <span className="text-gray-400">—</span>
            <span className="text-xl font-bold text-cyan-400">{consultant.price}</span>
          </div>
        </div>

        {/* Registrations Count */}
        <div className="text-center mb-6">
          <div className="flex items-center justify-center gap-2 text-gray-300">
            <Users className="w-4 h-4" />
            <span className="text-sm">
              {stats.consultations.byConsultant[consultant.id] || 0} registered
            </span>
          </div>
        </div>

        {/* Book Button */}
        <button
          onClick={() => onBookClick(consultant)}
          className="w-full py-3 bg-gradient-to-r from-cyan-500 to-purple-600 hover:from-cyan-400 hover:to-purple-500 rounded-lg font-semibold text-white transition-all duration-200 transform hover:scale-105"
        >
          Book Now
        </button>
      </div>
    </motion.div>
  );
}
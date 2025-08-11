'use client';

import { motion } from 'framer-motion';
import { Workshop } from '../data/workshopsData';
import { useStats } from '../hooks/useStats';
import { Users } from 'lucide-react';

interface WorkshopCardProps {
  workshop: Workshop;
  index: number;
  onMoreClick: (workshop: Workshop) => void;
  onBookClick: (workshop: Workshop) => void;
}

export default function WorkshopCard({ workshop, index, onMoreClick, onBookClick }: WorkshopCardProps) {
  const { stats } = useStats();
  return (
    <motion.div
      initial={{ 
        x: 0, 
        y: -index * 20, 
        rotate: Math.random() * 10 - 5,
        scale: 1 - index * 0.02
      }}
      animate={{ 
        x: 0, 
        y: 0, 
        rotate: 0,
        scale: 1
      }}
      transition={{ 
        duration: 0.8, 
        delay: index * 0.1,
        type: "spring",
        stiffness: 100
      }}
      whileHover={{ 
        y: -10, 
        scale: 1.02,
        transition: { duration: 0.2 }
      }}
      className="relative group cursor-pointer"
    >
      <div className="relative h-96 rounded-2xl overflow-hidden backdrop-blur-md bg-white/10 border border-white/20 shadow-2xl">
        {/* Background Image */}
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${workshop.image})` }}
        />
        
        {/* Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
        
        {/* Tags */}
        <div className="absolute top-4 left-4 z-10 flex gap-2">
          <span className="px-3 py-1 text-xs font-semibold bg-cyan-500/80 text-white rounded-full backdrop-blur-sm">
            {workshop.tag}
          </span>
          <span className={`px-3 py-1 text-xs font-semibold rounded-full backdrop-blur-sm ${
            workshop.mode === 'Online' ? 'bg-green-500/80' : 'bg-orange-500/80'
          } text-white`}>
            {workshop.mode}
          </span>
        </div>

        {/* Content */}
        <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
          <h3 className="text-xl font-bold mb-2 group-hover:text-cyan-300 transition-colors">
            {workshop.title}
          </h3>
          
          <p className="text-sm text-gray-300 mb-3">
            by {workshop.instructor}
          </p>
          
          <div className="flex justify-between items-center text-sm mb-4">
            <span>{workshop.date_time}</span>
            <span>{workshop.duration}</span>
          </div>
          
          <div className="flex justify-between items-center mb-4">
            <span className="text-2xl font-bold text-cyan-400">{workshop.price}</span>
            <div className="flex items-center gap-1 text-gray-300">
              <Users className="w-4 h-4" />
              <span className="text-sm">{stats.workshops.byWorkshop[workshop.id] || 0}</span>
            </div>
          </div>
          
          {/* Buttons */}
          <div className="flex gap-3">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onMoreClick(workshop);
              }}
              className="flex-1 py-2 px-4 bg-white/20 hover:bg-white/30 rounded-lg backdrop-blur-sm transition-all duration-200 text-sm font-medium"
            >
              More
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onBookClick(workshop);
              }}
              className="flex-1 py-2 px-4 bg-gradient-to-r from-cyan-500 to-purple-600 hover:from-cyan-400 hover:to-purple-500 rounded-lg transition-all duration-200 text-sm font-medium"
            >
              Book Now
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
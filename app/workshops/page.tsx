'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import WorkshopBackground from '../../components/WorkshopBackground';
import WorkshopCard from '../../components/WorkshopCard';
import WorkshopModal from '../../components/WorkshopModal';
import { workshopsData, Workshop } from '../../data/workshopsData';
import { useWorkshops, Workshop as FirebaseWorkshop } from '../../hooks/useWorkshops';
import { Search, Filter } from 'lucide-react';
import PageTransition from '../../components/PageTransition';

export default function WorkshopsPage() {
  const [selectedWorkshop, setSelectedWorkshop] = useState<Workshop | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [autoScrollToForm, setAutoScrollToForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTag, setSelectedTag] = useState('All');
  const [hasScrolled, setHasScrolled] = useState(false);
  const { workshops: firebaseWorkshops, loading } = useWorkshops();

  // Combine static and Firebase workshops
  const allWorkshops = [
    ...workshopsData,
    ...firebaseWorkshops.map(fw => ({
      id: fw.id,
      title: fw.title,
      instructor: 'Next Academy',
      image: fw.image || '/default-workshop.jpg',
      tag: 'Custom',
      mode: 'Online',
      date_time: 'TBD',
      seats: 100,
      duration: fw.duration || '2 hours',
      price: `${fw.price} EGP`,
      description: fw.description,
      audience: ['All levels'],
      outcomes: ['Practical skills', 'Expert guidance'],
      cta: 'Join Workshop'
    }))
  ];

  const tags = ['All', ...Array.from(new Set(allWorkshops.map(w => w.tag)))];

  const filteredWorkshops = allWorkshops.filter(workshop => {
    const matchesSearch = workshop.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         workshop.instructor.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesTag = selectedTag === 'All' || workshop.tag === selectedTag;
    return matchesSearch && matchesTag;
  });

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 100 && !hasScrolled) {
        setHasScrolled(true);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [hasScrolled]);

  const handleMoreClick = (workshop: Workshop) => {
    setSelectedWorkshop(workshop);
    setAutoScrollToForm(false);
    setIsModalOpen(true);
  };

  const handleBookClick = (workshop: Workshop) => {
    setSelectedWorkshop(workshop);
    setAutoScrollToForm(true);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setAutoScrollToForm(false);
    setTimeout(() => setSelectedWorkshop(null), 300);
  };

  return (
    <PageTransition>
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 relative overflow-hidden">
        {/* 3D Background */}
        <WorkshopBackground />
      
      {/* Content */}
      <div className="relative z-10 pt-24 pb-16">
        {/* Hero Section */}
        <div className="text-center mb-16 px-4">
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent"
          >
            Expert Workshops
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-xl md:text-2xl text-gray-300 max-w-3xl mx-auto"
          >
            Learn from industry experts and transform your skills with hands-on workshops
          </motion.p>
        </div>

        {/* Search and Filter */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="max-w-6xl mx-auto px-4 mb-12"
        >
          <div className="flex flex-col md:flex-row gap-4 items-center justify-center">
            {/* Search */}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search workshops or instructors..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-white/10 border border-white/20 rounded-xl backdrop-blur-sm text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400 transition-colors"
              />
            </div>

            {/* Filter */}
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <select
                value={selectedTag}
                onChange={(e) => setSelectedTag(e.target.value)}
                className="pl-10 pr-8 py-3 bg-white/10 border border-white/20 rounded-xl backdrop-blur-sm text-white focus:outline-none focus:border-cyan-400 transition-colors appearance-none cursor-pointer"
              >
                {tags.map(tag => (
                  <option key={tag} value={tag} className="bg-gray-900">
                    {tag}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </motion.div>

        {/* Workshop Cards */}
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredWorkshops.map((workshop, index) => (
              <WorkshopCard
                key={workshop.id}
                workshop={workshop}
                index={hasScrolled ? 0 : index}
                onMoreClick={handleMoreClick}
                onBookClick={handleBookClick}
              />
            ))}
          </div>

          {filteredWorkshops.length === 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-16"
            >
              <p className="text-xl text-gray-400">No workshops found matching your criteria.</p>
            </motion.div>
          )}
        </div>
      </div>

      {/* Workshop Modal */}
      <WorkshopModal
        workshop={selectedWorkshop}
        isOpen={isModalOpen}
        onClose={closeModal}
        autoScrollToForm={autoScrollToForm}
      />
      </div>
    </PageTransition>
  );
}
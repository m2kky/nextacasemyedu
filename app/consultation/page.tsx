'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import Interactive3DParallax from '../../components/Interactive3DParallax';
import ConsultantCard from '../../components/ConsultantCard';
import BookingModal from '../../components/BookingModal';
import { consultantsData, Consultant } from '../../data/consultantsData';
import { useConsultants, Consultant as FirebaseConsultant } from '../../hooks/useConsultants';
import { CheckCircle, Users, Calendar, MessageSquare } from 'lucide-react';
import PageTransition from '../../components/PageTransition';

export default function ConsultationPage() {
  const [selectedConsultant, setSelectedConsultant] = useState<Consultant | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { consultants: firebaseConsultants, loading } = useConsultants();

  // Combine static and Firebase consultants
  const allConsultants = [
    ...consultantsData,
    ...firebaseConsultants.map(fc => ({
      id: fc.id,
      name: fc.name,
      specialization: fc.title,
      bio: fc.description || 'Expert consultant at Next Academy',
      image: fc.image || '/default-consultant.jpg',
      duration: '45 min',
      price: `${fc.price} EGP`,
      expertise: fc.expertise || ['Consulting', 'Strategy']
    }))
  ];

  const handleBookClick = (consultant: Consultant) => {
    setSelectedConsultant(consultant);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setTimeout(() => setSelectedConsultant(null), 300);
  };

  const steps = [
    {
      icon: <Users className="w-8 h-8" />,
      title: "Choose your expert",
      description: "Select from our top consultants in branding, marketing, business, AI, and more."
    },
    {
      icon: <Calendar className="w-8 h-8" />,
      title: "Pick your time slot",
      description: "Choose a convenient date and time for your session."
    },
    {
      icon: <MessageSquare className="w-8 h-8" />,
      title: "Submit your questions",
      description: "Tell us what you need help with—so we can prepare tailored insights."
    },
    {
      icon: <CheckCircle className="w-8 h-8" />,
      title: "Meet online or in-person",
      description: "Get your consultation via Zoom, Google Meet, or at our office."
    }
  ];

  const faqs = [
    {
      question: "What happens after I book?",
      answer: "You'll receive an email confirmation with all session details. On the day, simply join the call or come to our office."
    },
    {
      question: "Can I reschedule or cancel?",
      answer: "Yes, up to 24 hours before your session. Please contact us for any changes."
    },
    {
      question: "Is the consultation confidential?",
      answer: "Absolutely. All consultations are 100% private and confidential."
    },
    {
      question: "What should I prepare for the session?",
      answer: "Come with specific questions or challenges. The more details you provide, the more tailored advice you'll receive."
    }
  ];

  return (
    <PageTransition>
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 relative overflow-hidden">
        {/* 3D Background */}
        <Interactive3DParallax />
        {/* Dark overlay for better contrast */}
        <div className="absolute inset-0 bg-black/40 z-5"></div>
      
      {/* Content */}
      <div className="relative z-10 pt-24 pb-16">
        {/* Hero Section */}
        <div className="text-center mb-20 px-4">
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent"
          >
            Book Your 1:1 Consultation
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-xl md:text-2xl text-gray-100 max-w-4xl mx-auto mb-8 drop-shadow-lg"
          >
            Unlock tailored advice and actionable strategies for your business, brand, or career. Choose your expert, select your slot, and get real solutions in a private session.
          </motion.p>
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            onClick={() => document.getElementById('consultants')?.scrollIntoView({ behavior: 'smooth' })}
            className="px-8 py-4 bg-gradient-to-r from-cyan-500 to-purple-600 rounded-full text-lg font-semibold hover:scale-105 transition-transform duration-300 shadow-lg shadow-cyan-500/25 text-white"
          >
            Book a Consultation
          </motion.button>
        </div>

        {/* How It Works */}
        <div className="max-w-6xl mx-auto px-4 mb-20">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="text-3xl md:text-4xl font-bold text-center text-white mb-12 drop-shadow-lg"
          >
            How It Works
          </motion.h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map((step, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.8 + index * 0.1 }}
                className="text-center"
              >
                <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-r from-cyan-500 to-purple-600 rounded-full flex items-center justify-center text-white">
                  {step.icon}
                </div>
                <h3 className="text-xl font-bold text-white mb-2 drop-shadow-lg">{step.title}</h3>
                <p className="text-gray-100 text-sm drop-shadow-lg">{step.description}</p>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Consultants Section */}
        <div id="consultants" className="max-w-7xl mx-auto px-4 mb-20">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 1.2 }}
            className="text-3xl md:text-4xl font-bold text-center text-white mb-12 drop-shadow-lg"
          >
            Meet Our Experts
          </motion.h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {allConsultants.map((consultant, index) => (
              <ConsultantCard
                key={consultant.id}
                consultant={consultant}
                index={index}
                onBookClick={handleBookClick}
              />
            ))}
          </div>
        </div>

        {/* FAQs */}
        <div className="max-w-4xl mx-auto px-4 mb-20">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 1.4 }}
            className="text-3xl md:text-4xl font-bold text-center text-white mb-12 drop-shadow-lg"
          >
            Frequently Asked Questions
          </motion.h2>
          
          <div className="space-y-6">
            {faqs.map((faq, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 1.6 + index * 0.1 }}
                className="p-6 backdrop-blur-md bg-white/10 border border-white/20 rounded-2xl"
              >
                <h3 className="text-xl font-bold text-white mb-3">{faq.question}</h3>
                <p className="text-gray-100">{faq.answer}</p>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Contact Support */}
        <div className="max-w-4xl mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 2.0 }}
            className="p-8 backdrop-blur-md bg-white/10 border border-white/20 rounded-2xl"
          >
            <h2 className="text-2xl font-bold text-white mb-4">Need Help?</h2>
            <p className="text-gray-100 mb-6">
              Contact us on WhatsApp, email support@nextacademy.com, or call 0100-000-0000
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <button className="px-6 py-3 bg-green-600 hover:bg-green-500 rounded-lg text-white font-semibold transition-colors">
                WhatsApp
              </button>
              <button className="px-6 py-3 bg-blue-600 hover:bg-blue-500 rounded-lg text-white font-semibold transition-colors">
                Email Us
              </button>
              <button className="px-6 py-3 bg-purple-600 hover:bg-purple-500 rounded-lg text-white font-semibold transition-colors">
                Call Us
              </button>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Booking Modal */}
      <BookingModal
        consultant={selectedConsultant}
        isOpen={isModalOpen}
        onClose={closeModal}
      />
      </div>
    </PageTransition>
  );
}
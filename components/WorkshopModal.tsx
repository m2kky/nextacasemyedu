'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Workshop } from '../data/workshopsData';
import { X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import PaymentModal from './PaymentModal';
import { registerForWorkshop } from '../lib/bookingService';

interface WorkshopModalProps {
  workshop: Workshop | null;
  isOpen: boolean;
  onClose: () => void;
  autoScrollToForm?: boolean;
}

export default function WorkshopModal({ workshop, isOpen, onClose, autoScrollToForm }: WorkshopModalProps) {
  const formRef = useRef<HTMLDivElement>(null);
  
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    questions: ''
  });
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [showPayment, setShowPayment] = useState(false);
  const [bookingId, setBookingId] = useState<string>('');

  useEffect(() => {
    if (isOpen && autoScrollToForm && formRef.current) {
      setTimeout(() => {
        formRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 300);
    }
  }, [isOpen, autoScrollToForm]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');
    
    try {
      const result = await registerForWorkshop({
        workshopId: workshop?.id || '',
        participantName: `${formData.firstName} ${formData.lastName}`,
        participantEmail: formData.email,
        participantPhone: formData.phone
      });

      setBookingId(result.id);
      setShowPayment(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Network error. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!workshop) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.8)' }}
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-black/20 backdrop-blur-xl border border-white/20 rounded-3xl shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              onClick={onClose}
              className="absolute top-6 right-6 z-10 p-2 bg-white/10 hover:bg-white/20 rounded-full backdrop-blur-sm transition-all duration-200"
            >
              <X className="w-6 h-6 text-white" />
            </button>

            {/* Header Section */}
            <div className="p-8 text-white">
              <div className="flex flex-col lg:flex-row gap-8 mb-8">
                {/* Instructor Image */}
                <div className="lg:w-1/3">
                  <div className="relative h-80 rounded-2xl overflow-hidden">
                    <div 
                      className="absolute inset-0 bg-cover bg-center bg-no-repeat"
                      style={{ 
                        backgroundImage: `url(${workshop.image})`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center top'
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                    <div className="absolute bottom-4 left-4">
                      <span className="inline-block px-3 py-1 text-sm font-semibold bg-cyan-500/80 rounded-full backdrop-blur-sm">
                        {workshop.tag}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Workshop Info */}
                <div className="lg:w-2/3 flex flex-col justify-between">
                  <div>
                    <h2 className="text-4xl font-bold mb-3">{workshop.title}</h2>
                    <p className="text-xl text-gray-300 mb-6">by {workshop.instructor}</p>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="text-center p-4 bg-white/5 rounded-xl backdrop-blur-sm">
                      <h4 className="text-sm text-gray-400 mb-1">Date & Time</h4>
                      <p className="font-semibold">{workshop.date_time}</p>
                    </div>
                    <div className="text-center p-4 bg-white/5 rounded-xl backdrop-blur-sm">
                      <h4 className="text-sm text-gray-400 mb-1">Duration</h4>
                      <p className="font-semibold">{workshop.duration}</p>
                    </div>
                    <div className="text-center p-4 bg-white/5 rounded-xl backdrop-blur-sm">
                      <h4 className="text-sm text-gray-400 mb-1">Price</h4>
                      <p className="font-semibold text-cyan-400 text-xl">{workshop.price}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Description */}
              <div className="mb-8">
                <h3 className="text-xl font-bold mb-4">About This Workshop</h3>
                <p className="text-gray-300 leading-relaxed">{workshop.description}</p>
              </div>

              {/* Target Audience */}
              <div className="mb-8">
                <h3 className="text-xl font-bold mb-4">Who Should Attend</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {workshop.audience.map((item, index) => (
                    <div key={index} className="flex items-center p-3 bg-white/5 rounded-lg backdrop-blur-sm">
                      <div className="w-2 h-2 bg-cyan-400 rounded-full mr-3" />
                      <span className="text-gray-300">{item}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Learning Outcomes */}
              <div className="mb-8">
                <h3 className="text-xl font-bold mb-4">What You'll Learn</h3>
                <div className="space-y-3">
                  {workshop.outcomes.map((outcome, index) => (
                    <div key={index} className="flex items-start p-3 bg-white/5 rounded-lg backdrop-blur-sm">
                      <div className="w-6 h-6 bg-gradient-to-r from-cyan-500 to-purple-600 rounded-full flex items-center justify-center mr-3 mt-0.5 flex-shrink-0">
                        <span className="text-white text-sm font-bold">{index + 1}</span>
                      </div>
                      <span className="text-gray-300">{outcome}</span>
                    </div>
                  ))}
                </div>
              </div>


              
              {/* Error Message */}
              {error && (
                <div className="mb-6 p-4 bg-red-500/20 border border-red-500/50 rounded-xl text-red-300 text-center">
                  {error}
                </div>
              )}

              {/* Registration Form */}
              <div ref={formRef} className="bg-white/5 rounded-2xl p-6 backdrop-blur-sm">
                <h3 className="text-xl font-bold mb-6 text-center">Register Now</h3>
                
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input
                      type="text"
                      placeholder="First Name"
                      value={formData.firstName}
                      onChange={(e) => setFormData({...formData, firstName: e.target.value})}
                      className="w-full p-3 bg-white/10 border border-white/20 rounded-lg backdrop-blur-sm text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400 transition-colors"
                      required
                    />
                    <input
                      type="text"
                      placeholder="Last Name"
                      value={formData.lastName}
                      onChange={(e) => setFormData({...formData, lastName: e.target.value})}
                      className="w-full p-3 bg-white/10 border border-white/20 rounded-lg backdrop-blur-sm text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400 transition-colors"
                      required
                    />
                  </div>
                  
                  <input
                    type="email"
                    placeholder="Email Address"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    className="w-full p-3 bg-white/10 border border-white/20 rounded-lg backdrop-blur-sm text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400 transition-colors"
                    required
                  />
                  
                  <input
                    type="tel"
                    placeholder="Phone Number"
                    value={formData.phone}
                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                    className="w-full p-3 bg-white/10 border border-white/20 rounded-lg backdrop-blur-sm text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400 transition-colors"
                  />
                  
                  <textarea
                    placeholder="Any questions or special requirements?"
                    value={formData.questions}
                    onChange={(e) => setFormData({...formData, questions: e.target.value})}
                    rows={3}
                    className="w-full p-3 bg-white/10 border border-white/20 rounded-lg backdrop-blur-sm text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400 transition-colors resize-none"
                  />
                  
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-4 bg-gradient-to-r from-cyan-500 to-purple-600 hover:from-cyan-400 hover:to-purple-500 rounded-lg font-semibold text-white transition-all duration-200 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                  >
                    {isSubmitting ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                        Registering...
                      </>
                    ) : (
                      `${workshop.cta} - ${workshop.price}`
                    )}
                  </button>
                </form>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
      
      {/* Payment Modal */}
      <PaymentModal
        isOpen={showPayment}
        onClose={() => {
          setShowPayment(false);
          setSuccess(true);
          setFormData({
            firstName: '',
            lastName: '',
            email: '',
            phone: '',
            questions: ''
          });
          setTimeout(() => {
            setSuccess(false);
            onClose();
          }, 1000);
        }}
        amount={workshop?.price || ''}
        type="workshop"
        bookingId={bookingId}
      />
    </AnimatePresence>
  );
}
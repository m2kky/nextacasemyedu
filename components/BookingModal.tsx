'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Consultant } from '../data/consultantsData';
import { X } from 'lucide-react';
import { useState } from 'react';
import PaymentModal from './PaymentModal';
import { bookConsultation } from '../lib/bookingService';

interface BookingModalProps {
  consultant: Consultant | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function BookingModal({ consultant, isOpen, onClose }: BookingModalProps) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    date: '',
    time: '',
    sessionType: 'online',
    challenge: ''
  });
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [showPayment, setShowPayment] = useState(false);
  const [bookingId, setBookingId] = useState<string>('');

  const timeSlots = [
    '9:00 AM', '10:00 AM', '11:00 AM', '12:00 PM',
    '1:00 PM', '2:00 PM', '3:00 PM', '4:00 PM',
    '5:00 PM', '6:00 PM', '7:00 PM', '8:00 PM'
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');
    
    try {
      const result = await bookConsultation({
        consultantId: consultant?.id || '',
        clientName: formData.name,
        clientEmail: formData.email,
        clientPhone: formData.phone,
        date: formData.date,
        time: formData.time,
        questions: formData.challenge
      });

      setBookingId(result.id);
      setShowPayment(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Network error. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!consultant) return null;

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
            className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-black/20 backdrop-blur-xl border border-white/20 rounded-3xl shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              onClick={onClose}
              className="absolute top-6 right-6 z-10 p-2 bg-white/10 hover:bg-white/20 rounded-full backdrop-blur-sm transition-all duration-200"
            >
              <X className="w-6 h-6 text-white" />
            </button>

            {/* Header */}
            <div className="p-8 pb-4">
              <div className="text-center mb-6">
                <div className="w-20 h-20 mx-auto mb-4 rounded-full overflow-hidden border-4 border-cyan-400/50">
                  <div 
                    className="w-full h-full bg-cover bg-center"
                    style={{ backgroundImage: `url(${consultant.image})` }}
                  />
                </div>
                <h2 className="text-2xl font-bold text-white mb-2">Book Consultation</h2>
                <p className="text-cyan-400 font-semibold">{consultant.name}</p>
                <p className="text-gray-300 text-sm">{consultant.specialization}</p>
              </div>
            </div>


            
            {/* Error Message */}
            {error && (
              <div className="px-8 pb-4">
                <div className="p-4 bg-red-500/20 border border-red-500/50 rounded-xl text-red-300 text-center">
                  {error}
                </div>
              </div>
            )}

            {/* Booking Form */}
            <div className="px-8 pb-8">
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Personal Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input
                    type="text"
                    placeholder="Your Name"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className="w-full p-3 bg-white/10 border border-white/20 rounded-lg backdrop-blur-sm text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400 transition-colors"
                    required
                  />
                  <input
                    type="email"
                    placeholder="Your Email"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    className="w-full p-3 bg-white/10 border border-white/20 rounded-lg backdrop-blur-sm text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400 transition-colors"
                    required
                  />
                </div>

                <input
                  type="tel"
                  placeholder="Phone Number (optional)"
                  value={formData.phone}
                  onChange={(e) => setFormData({...formData, phone: e.target.value})}
                  className="w-full p-3 bg-white/10 border border-white/20 rounded-lg backdrop-blur-sm text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400 transition-colors"
                />

                {/* Date & Time */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({...formData, date: e.target.value})}
                    className="w-full p-3 bg-white/10 border border-white/20 rounded-lg backdrop-blur-sm text-white focus:outline-none focus:border-cyan-400 transition-colors"
                    required
                  />
                  <select
                    value={formData.time}
                    onChange={(e) => setFormData({...formData, time: e.target.value})}
                    className="w-full p-3 bg-white/10 border border-white/20 rounded-lg backdrop-blur-sm text-white focus:outline-none focus:border-cyan-400 transition-colors"
                    required
                  >
                    <option value="" className="bg-gray-900">Select Time</option>
                    {timeSlots.map(time => (
                      <option key={time} value={time} className="bg-gray-900">{time}</option>
                    ))}
                  </select>
                </div>

                {/* Session Type */}
                <div>
                  <label className="block text-white font-semibold mb-3">Session Type</label>
                  <div className="flex gap-4">
                    <label className="flex items-center">
                      <input
                        type="radio"
                        name="sessionType"
                        value="online"
                        checked={formData.sessionType === 'online'}
                        onChange={(e) => setFormData({...formData, sessionType: e.target.value})}
                        className="mr-2"
                      />
                      <span className="text-white">Online (Zoom/Meet)</span>
                    </label>
                    <label className="flex items-center">
                      <input
                        type="radio"
                        name="sessionType"
                        value="in-person"
                        checked={formData.sessionType === 'in-person'}
                        onChange={(e) => setFormData({...formData, sessionType: e.target.value})}
                        className="mr-2"
                      />
                      <span className="text-white">In-person</span>
                    </label>
                  </div>
                </div>

                {/* Challenge Description */}
                <textarea
                  placeholder="Tell us about your challenge or what you want to discuss..."
                  value={formData.challenge}
                  onChange={(e) => setFormData({...formData, challenge: e.target.value})}
                  rows={4}
                  className="w-full p-3 bg-white/10 border border-white/20 rounded-lg backdrop-blur-sm text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400 transition-colors resize-none"
                  required
                />

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-4 bg-gradient-to-r from-cyan-500 to-purple-600 hover:from-cyan-400 hover:to-purple-500 rounded-lg font-semibold text-white transition-all duration-200 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                      Booking...
                    </>
                  ) : (
                    `Confirm Booking - ${consultant.price}`
                  )}
                </button>
              </form>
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
            name: '',
            email: '',
            phone: '',
            date: '',
            time: '',
            sessionType: 'online',
            challenge: ''
          });
          setTimeout(() => {
            setSuccess(false);
            onClose();
          }, 1000);
        }}
        amount={consultant?.price || ''}
        type="consultation"
        bookingId={bookingId}
      />
    </AnimatePresence>
  );
}
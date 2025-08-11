'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X, Upload } from 'lucide-react';
import { useState, useRef } from 'react';
import PaymentButton from './PaymentButton';
import PaymentSuccess from './PaymentSuccess';
import { storage, db } from '../lib/firebase';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { doc, updateDoc } from 'firebase/firestore';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  amount: string;
  type: 'consultation' | 'workshop';
  bookingId?: string;
}

export default function PaymentModal({ isOpen, onClose, amount, type, bookingId }: PaymentModalProps) {
  const [step, setStep] = useState<'payment' | 'upload' | 'success'>('payment');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const paymentMethods = [
    { id: 'vodafone', name: 'E-Wallet (Vodafone Cash)', details: '01098620547' },
    { id: 'instapay', name: 'InstaPay', details: '@Nextacademy' },
    { id: 'telda', name: 'Telda', details: '@nextaacademy' }
  ];

  const handleFileSelect = () => {
    if (!selectedPaymentMethod) {
      alert('Please select a payment method first!');
      return;
    }
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setStep('upload');
    }
  };

  const handleUpload = async () => {
    if (!selectedFile || !bookingId) return;
    
    setIsUploading(true);
    
    try {
      // Upload image to Firebase Storage
      const imageRef = ref(storage, `payment-receipts/${bookingId}-${Date.now()}`);
      await uploadBytes(imageRef, selectedFile);
      const imageUrl = await getDownloadURL(imageRef);
      
      // Update booking with payment info
      const collectionName = type === 'consultation' ? 'consultations' : 'workshop_registrations';
      const docRef = doc(db, collectionName, bookingId);
      
      await updateDoc(docRef, {
        paymentMethod: selectedPaymentMethod,
        paymentReceiptUrl: imageUrl,
        paymentStatus: 'pending_verification',
        paymentUploadedAt: new Date()
      });
      
      // Play payment sound
      try {
        const audio = new Audio('/payment.mp3');
        audio.volume = 0.5;
        audio.play().catch(() => {});
      } catch (error) {
        console.log('Could not play payment sound');
      }
      
      setStep('success');
      
      // Auto close after success animation
      setTimeout(() => {
        onClose();
        setStep('payment');
        setSelectedFile(null);
        setSelectedPaymentMethod('');
      }, 4000);
      
    } catch (error) {
      console.error('Error uploading payment:', error);
      alert('Failed to upload payment. Please try again.');
      setIsUploading(false);
    }
  };

  const handleClose = () => {
    onClose();
    setStep('payment');
    setSelectedFile(null);
    setSelectedPaymentMethod('');
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.8)' }}
          onClick={handleClose}
        >
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="relative w-full max-w-md bg-black/20 backdrop-blur-xl border border-white/20 rounded-3xl shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              onClick={handleClose}
              className="absolute top-6 right-6 z-10 p-2 bg-white/10 hover:bg-white/20 rounded-full backdrop-blur-sm transition-all duration-200"
            >
              <X className="w-6 h-6 text-white" />
            </button>

            <div className="p-8">
              {step === 'payment' && (
                <>
                  <h2 className="text-2xl font-bold text-white mb-6 text-center">
                    Complete Payment
                  </h2>
                  
                  <div className="text-center mb-6">
                    <div className="text-3xl font-bold text-cyan-400 mb-2">{amount}</div>
                    <div className="text-gray-300">
                      {type === 'consultation' ? 'Consultation Fee' : 'Workshop Fee'}
                    </div>
                  </div>

                  <div className="mb-6">
                    <h3 className="text-white font-semibold mb-4 text-center">Choose Payment Method:</h3>
                    <div className="space-y-3">
                      {paymentMethods.map((method) => (
                        <div 
                          key={method.id}
                          onClick={() => setSelectedPaymentMethod(method.id)}
                          className={`bg-white/5 rounded-xl p-4 border cursor-pointer transition-all duration-200 ${
                            selectedPaymentMethod === method.id 
                              ? 'border-cyan-400 bg-cyan-400/10' 
                              : 'border-white/10 hover:border-white/30'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                              selectedPaymentMethod === method.id 
                                ? 'border-cyan-400 bg-cyan-400' 
                                : 'border-gray-400'
                            }`}>
                              {selectedPaymentMethod === method.id && (
                                <div className="w-2 h-2 bg-white rounded-full"></div>
                              )}
                            </div>
                            <div className="flex-1">
                              <h4 className="text-white font-semibold">
                                {method.id === 'vodafone' && '📱'}
                                {method.id === 'instapay' && '💳'}
                                {method.id === 'telda' && '🏦'}
                                {' '}{method.name}
                              </h4>
                              {selectedPaymentMethod === method.id && (
                                <p className="text-cyan-300 text-sm mt-1 font-medium">
                                  {method.details}
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="text-center mb-6">
                    <p className="text-gray-300 text-sm mb-4">
                      After payment, upload your screenshot below:
                    </p>
                    <PaymentButton 
                      onClick={handleFileSelect} 
                      disabled={!selectedPaymentMethod}
                    />
                  </div>
                </>
              )}

              {step === 'upload' && (
                <>
                  <h2 className="text-2xl font-bold text-white mb-6 text-center">
                    Upload Payment Screenshot
                  </h2>
                  
                  {selectedFile && (
                    <div className="bg-white/5 rounded-xl p-4 border border-white/10 mb-6">
                      <div className="flex items-center gap-3">
                        <Upload className="w-5 h-5 text-cyan-400" />
                        <div>
                          <p className="text-white font-medium">{selectedFile.name}</p>
                          <p className="text-gray-400 text-sm">
                            {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="flex gap-3">
                    <button
                      onClick={() => setStep('payment')}
                      className="flex-1 py-3 px-4 bg-white/10 border border-white/20 rounded-xl text-white hover:bg-white/20 transition-colors"
                    >
                      Back
                    </button>
                    <button
                      onClick={handleUpload}
                      disabled={isUploading}
                      className="flex-1 py-3 px-4 bg-gradient-to-r from-cyan-500 to-purple-600 rounded-xl text-white font-semibold hover:from-cyan-400 hover:to-purple-500 transition-all disabled:opacity-50 flex items-center justify-center"
                    >
                      {isUploading ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                          Uploading...
                        </>
                      ) : (
                        'Done'
                      )}
                    </button>
                  </div>
                </>
              )}

              {step === 'success' && (
                <div className="text-center">
                  <PaymentSuccess />
                  <div className="mt-6 p-4 bg-green-500/20 border border-green-500/50 rounded-xl text-green-300">
                    ✅ {type === 'consultation' ? 'Consultation' : 'Registration'} successful! We'll contact you soon.
                  </div>
                </div>
              )}
            </div>

            {/* Hidden file input */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
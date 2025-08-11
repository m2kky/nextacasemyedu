'use client';

import { motion } from 'framer-motion';
import { useState } from 'react';
import { FaPhone, FaEnvelope, FaMapMarkerAlt, FaWhatsapp, FaClock } from 'react-icons/fa';
import ContactForm from '@/components/ContactForm';
import ContactMap from '@/components/ContactMap';
import Interactive3DParallax from '@/components/Interactive3DParallax';
import SocialIcons from '@/components/SocialIcons';
import PageTransition from '@/components/PageTransition';

export default function ContactPage() {
  return (
    <PageTransition>
      <div className="min-h-screen relative overflow-hidden">
        {/* 3D Background */}
        <Interactive3DParallax />
      
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-4 z-10">
        <div className="max-w-6xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease: "easeOut" }}
            className="backdrop-blur-md bg-white/5 rounded-3xl p-12 border border-white/10 shadow-2xl"
          >
            <h1 className="text-3xl sm:text-5xl md:text-7xl font-bold bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent mb-6">
              Stay Connected!
            </h1>
            
            <p className="text-lg sm:text-xl md:text-2xl text-gray-300 max-w-4xl mx-auto leading-relaxed">
              Whether you have a question, want to book a consultation, or just want to know more about our programs, our team is always ready to help. Send us a message and we'll get back to you as soon as possible.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Main Content */}
      <section className="relative px-4 pb-20 z-10">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
            
            {/* Contact Form */}
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
            >
              <ContactForm />
            </motion.div>

            {/* Contact Information */}
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.6 }}
              className="space-y-8"
            >
              {/* Contact Info Card */}
              <div className="backdrop-blur-md bg-white/5 rounded-3xl p-6 sm:p-8 border border-white/10 shadow-2xl">
                <h3 className="text-2xl sm:text-3xl font-bold text-white mb-6 sm:mb-8 bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">Get in Touch</h3>
                
                <div className="space-y-4 sm:space-y-6">
                  <div className="flex items-center space-x-4">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-r from-cyan-500 to-purple-500 rounded-full flex items-center justify-center flex-shrink-0">
                      <FaMapMarkerAlt className="text-white text-sm sm:text-lg" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-gray-300 text-sm">Address</p>
                      <p className="text-white text-sm sm:text-base break-words">Next Academy HQ, 10 El Batal Ahmed Abdel Aziz St, Dokki, Giza, Egypt</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-4">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-r from-green-500 to-blue-500 rounded-full flex items-center justify-center flex-shrink-0">
                      <FaPhone className="text-white text-sm sm:text-lg" />
                    </div>
                    <div>
                      <p className="text-gray-300 text-sm">Phone</p>
                      <a href="tel:+201505822735" className="text-white hover:text-cyan-400 transition-colors text-sm sm:text-base">
                        +20 150 582 2735
                      </a>
                    </div>
                  </div>

                  <div className="flex items-center space-x-4">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-r from-pink-500 to-red-500 rounded-full flex items-center justify-center flex-shrink-0">
                      <FaEnvelope className="text-white text-sm sm:text-lg" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-gray-300 text-sm">Email</p>
                      <div className="space-y-1">
                        <a href="mailto:nextacademyedu@gmail.com" className="text-white hover:text-cyan-400 transition-colors block text-sm sm:text-base break-all">
                          nextacademyedu@gmail.com
                        </a>
                        <a href="mailto:info@nextacademy.com" className="text-white hover:text-cyan-400 transition-colors block text-sm sm:text-base break-all">
                          info@nextacademy.com
                        </a>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-4">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-full flex items-center justify-center flex-shrink-0">
                      <FaClock className="text-white text-sm sm:text-lg" />
                    </div>
                    <div>
                      <p className="text-gray-300 text-sm">Office Hours</p>
                      <p className="text-white text-sm sm:text-base">Sunday – Thursday: 10:00 AM – 6:00 PM</p>
                    </div>
                  </div>
                </div>

                {/* Quick Contact Buttons */}
                <div className="mt-6 sm:mt-8 flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-4">
                  <a
                    href="https://wa.me/201505822735"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 bg-green-600 hover:bg-green-700 text-white py-3 px-4 rounded-xl flex items-center justify-center space-x-2 transition-colors"
                  >
                    <FaWhatsapp className="text-sm sm:text-lg" />
                    <span className="text-sm sm:text-base">WhatsApp</span>
                  </a>
                  <a
                    href="mailto:nextacademyedu@gmail.com"
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-3 px-4 rounded-xl flex items-center justify-center space-x-2 transition-colors"
                  >
                    <FaEnvelope className="text-sm sm:text-lg" />
                    <span className="text-sm sm:text-base">Email</span>
                  </a>
                </div>
              </div>

              {/* Social Media */}
              <div className="backdrop-blur-md bg-white/5 rounded-3xl p-6 sm:p-8 border border-white/10 shadow-2xl">
                <h3 className="text-2xl sm:text-3xl font-bold text-white mb-6 sm:mb-8 bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent text-center">Find us on Social</h3>
                <SocialIcons />
              </div>
            </motion.div>
          </div>

          {/* Map Section */}
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.8 }}
            className="mt-16"
          >
            <div className="backdrop-blur-md bg-white/5 rounded-3xl p-6 sm:p-8 border border-white/10 shadow-2xl">
              <h3 className="text-2xl sm:text-3xl font-bold text-white mb-6 sm:mb-8 text-center bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">Our Location</h3>
              <ContactMap />
            </div>
          </motion.div>
        </div>
      </section>
      </div>
    </PageTransition>
  );
}
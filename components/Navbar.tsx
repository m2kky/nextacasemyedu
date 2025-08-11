'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';

export default function Navbar() {
  const pathname = usePathname();
  const isHome = pathname === '/';
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const navItems = [
    { name: 'About', href: '/about' },
    { name: 'Workshops', href: '/workshops' },
    { name: 'Consultation', href: '/consultation' },
    { name: 'Contact', href: '/contact' }
  ];

  const homeItem = { name: 'Home', href: '/' };

  return (
    <>
      {/* Desktop Navbar */}
      <nav className={`fixed z-50 hidden sm:block ${
        isHome 
          ? 'bottom-8 left-1/2 transform -translate-x-1/2' 
          : 'top-8 right-8'
      }`}>
        <div className={`flex gap-8 ${
          !isHome ? 'backdrop-blur-md bg-white/10 border border-white/20 rounded-2xl px-6 py-3 shadow-lg' : ''
        }`}>
          {!isHome && (
            <Link 
              href={homeItem.href}
              className="text-white hover:text-cyan-400 transition-colors duration-300 text-lg font-medium"
            >
              {homeItem.name}
            </Link>
          )}
          {navItems.map((item) => (
            <Link 
              key={item.name}
              href={item.href}
              className="text-white hover:text-cyan-400 transition-colors duration-300 text-lg font-medium"
            >
              {item.name}
            </Link>
          ))}
        </div>
      </nav>

      {/* Mobile Hamburger Menu */}
      <div className="fixed top-6 right-6 z-50 sm:hidden">
        <button 
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          className="flex flex-col gap-1 p-2"
        >
          <div className={`w-6 h-0.5 bg-white transition-all duration-300 ${isMenuOpen ? 'rotate-45 translate-y-1.5' : ''}`}></div>
          <div className={`w-6 h-0.5 bg-white transition-all duration-300 ${isMenuOpen ? 'opacity-0' : ''}`}></div>
          <div className={`w-6 h-0.5 bg-white transition-all duration-300 ${isMenuOpen ? '-rotate-45 -translate-y-1.5' : ''}`}></div>
        </button>
        
        {isMenuOpen && (
          <div className="absolute top-12 right-0 backdrop-blur-md bg-black/80 border border-white/20 rounded-2xl p-4 min-w-[150px]">
            {!isHome && (
              <Link 
                href={homeItem.href}
                className="block text-white hover:text-cyan-400 transition-colors duration-300 py-2 text-lg font-medium"
                onClick={() => setIsMenuOpen(false)}
              >
                {homeItem.name}
              </Link>
            )}
            {navItems.map((item) => (
              <Link 
                key={item.name}
                href={item.href}
                className="block text-white hover:text-cyan-400 transition-colors duration-300 py-2 text-lg font-medium"
                onClick={() => setIsMenuOpen(false)}
              >
                {item.name}
              </Link>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
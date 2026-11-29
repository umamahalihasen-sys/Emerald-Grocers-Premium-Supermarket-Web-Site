'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  Store, 
  Menu, 
  X, 
  MessageCircle, 
  Phone, 
  Clock, 
  MapPin, 
  Sparkles,
  ShoppingBag
} from 'lucide-react';

interface NavbarProps {
  settings?: {
    supermarketName?: string;
    tagline?: string;
    phone?: string;
    whatsapp?: string;
    openingHours?: string;
    address?: string;
  };
}

export default function Navbar({ settings }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  const supermarketName = settings?.supermarketName || 'Emerald Grocers';
  const tagline = settings?.tagline || 'Premium Quality Everyday';
  const phone = settings?.phone || '+94 11 234 5678';
  const rawWhatsapp = settings?.whatsapp || '+94 77 123 4567';
  const cleanWhatsapp = rawWhatsapp.replace(/[^\d]/g, '');
  const openingHours = settings?.openingHours || 'Mon - Sun: 7:30 AM - 10:00 PM';

  const navLinks = [
    { name: 'Home', href: '/' },
    { name: 'About Us', href: '/about' },
    { name: 'Products', href: '/products' },
    { name: 'Offers & Gallery', href: '/offers' },
    { name: 'Contact Us', href: '/contact' },
  ];

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname.startsWith(href);
  };

  return (
    <header className="sticky top-0 z-50 w-full shadow-md bg-forest text-white transition-all">
      {/* Top Notification / Store Info Bar */}
      <div className="bg-forest-950/80 border-b border-forest-800/60 px-3 sm:px-4 py-1.5 text-[11px] sm:text-xs text-cream-200">
        <div className="max-w-7xl mx-auto flex flex-wrap justify-between items-center gap-2">
          <div className="flex items-center gap-2 sm:gap-4 min-w-0">
            <span className="flex items-center gap-1.5 text-gold-300 font-medium">
              <Clock className="w-3.5 h-3.5 text-gold-400" />
              <span className="truncate max-w-[190px] sm:max-w-none">{openingHours}</span>
            </span>
            <span className="hidden sm:flex items-center gap-1.5 text-cream-300">
              <MapPin className="w-3.5 h-3.5 text-gold-400" />
              {settings?.address || '142 Galle Road, Colombo 03'}
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-4 text-cream-300">
            <a 
              href={`tel:${phone}`} 
              className="flex items-center gap-1.5 hover:text-gold-300 transition-colors"
            >
              <Phone className="w-3.5 h-3.5 text-gold-400" />
              <span className="hidden md:inline">Call Store:</span>
              <span className="hidden sm:inline">{phone}</span>
            </a>
            <span className="hidden sm:block text-forest-700">|</span>
            <span className="hidden sm:flex text-gold-300 items-center gap-1 font-medium">
              <Sparkles className="w-3 h-3 text-gold-400" />
              In-Store Purchases Only
            </span>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          {/* Brand Identity / Logo */}
          <Link href="/" className="flex items-center gap-2 sm:gap-3 group min-w-0">
            <div className="w-10 h-10 sm:w-12 sm:h-12 shrink-0 rounded-xl bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center text-forest-950 shadow-lg group-hover:scale-105 transition-transform duration-200">
              <Store className="w-6 h-6 sm:w-7 sm:h-7 stroke-[2.2]" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="block max-w-[150px] sm:max-w-none truncate text-lg sm:text-2xl font-serif font-bold tracking-tight text-white group-hover:text-gold-300 transition-colors">
                  {supermarketName}
                </span>
              </div>
              <p className="hidden xs:block text-[10px] sm:text-[11px] uppercase tracking-wider text-gold-300/90 font-medium truncate max-w-[150px] sm:max-w-none">
                {tagline}
              </p>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1">
            {navLinks.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all relative ${
                    active
                      ? 'text-gold-300 font-semibold bg-forest-800/80 shadow-inner'
                      : 'text-cream-200 hover:text-white hover:bg-forest-800/40'
                  }`}
                >
                  {link.name}
                  {active && (
                    <span className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-4 h-0.5 bg-gold-400 rounded-full" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Action CTAs */}
          <div className="hidden sm:flex items-center gap-3">
            <a
              href={`https://wa.me/${cleanWhatsapp}?text=Hello%20Emerald%20Grocers,%20I%20would%20like%20to%20inquire%20about%20product%20availability`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#25D366] hover:bg-[#20ba59] text-white text-sm font-semibold shadow-md hover:shadow-lg transition-all transform hover:-translate-y-0.5"
            >
              <MessageCircle className="w-4 h-4 fill-white" />
              <span>WhatsApp Store</span>
            </a>

            <Link
              href="/products"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-gold hover:bg-gold-600 text-forest-950 text-sm font-semibold shadow-md hover:shadow-lg transition-all transform hover:-translate-y-0.5"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Catalogue</span>
            </Link>
          </div>

          {/* Mobile menu button */}
          <div className="flex lg:hidden items-center gap-2">
            <a
              href={`https://wa.me/${cleanWhatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp"
              className="p-2.5 min-w-11 min-h-11 flex items-center justify-center rounded-lg bg-[#25D366] text-white sm:hidden"
            >
              <MessageCircle className="w-5 h-5 fill-white" />
            </a>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              type="button"
              className="p-2.5 min-w-11 min-h-11 rounded-lg bg-forest-800 text-cream-200 hover:text-white hover:bg-forest-700 focus:outline-none"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden max-h-[calc(100dvh-5rem)] overflow-y-auto bg-forest-950 border-t border-forest-800 px-4 pt-3 pb-[calc(1.5rem+env(safe-area-inset-bottom))] space-y-3 animate-in slide-in-from-top-2 duration-200">
          <nav className="flex flex-col space-y-1">
            {navLinks.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`px-4 py-3 rounded-lg text-base font-medium flex items-center justify-between ${
                    active
                      ? 'bg-forest-800 text-gold-300 font-semibold'
                      : 'text-cream-200 hover:bg-forest-900 hover:text-white'
                  }`}
                >
                  <span>{link.name}</span>
                  {active && <span className="w-2 h-2 rounded-full bg-gold-400" />}
                </Link>
              );
            })}
          </nav>

          <div className="pt-3 border-t border-forest-800 space-y-2.5">
            <a
              href={`https://wa.me/${cleanWhatsapp}?text=Hello%20Emerald%20Grocers,%20I%20would%20like%20to%20inquire%20about%20product%20availability`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-[#25D366] text-white font-semibold text-sm shadow"
            >
              <MessageCircle className="w-4 h-4 fill-white" />
              <span>Chat on WhatsApp</span>
            </a>

            <div className="p-3 rounded-lg bg-forest-900/80 text-xs text-cream-300 text-center space-y-1">
              <p className="font-semibold text-gold-400">Physical In-Store Shopping</p>
              <p>Please visit our supermarket at 142 Galle Road, Colombo 03 to purchase items.</p>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

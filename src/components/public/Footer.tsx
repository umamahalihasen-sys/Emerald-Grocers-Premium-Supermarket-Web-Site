import React from 'react';
import Link from 'next/link';
import { 
  Store, 
  MapPin, 
  Phone, 
  Mail, 
  Clock, 
  MessageCircle, 
  ShieldCheck, 
  Lock,
  ExternalLink,
  ChevronRight,
  HeartHandshake
} from 'lucide-react';

interface FooterProps {
  settings?: {
    supermarketName?: string;
    tagline?: string;
    phone?: string;
    whatsapp?: string;
    email?: string;
    address?: string;
    openingHours?: string;
    facebookUrl?: string | null;
    instagramUrl?: string | null;
    mapUrl?: string;
    noticeText?: string;
  };
}

export default function Footer({ settings }: FooterProps) {
  const supermarketName = settings?.supermarketName || 'Emerald Grocers';
  const tagline = settings?.tagline || 'Premium Quality Everyday';
  const phone = settings?.phone || '+94 11 234 5678';
  const rawWhatsapp = settings?.whatsapp || '+94 77 123 4567';
  const cleanWhatsapp = rawWhatsapp.replace(/[^\d]/g, '');
  const email = settings?.email || 'info@emeraldgrocers.lk';
  const address = settings?.address || '142 Galle Road, Colombo 03, Sri Lanka';
  const openingHours = settings?.openingHours || 'Mon - Sun: 7:30 AM - 10:00 PM';
  const mapUrl = settings?.mapUrl || 'https://maps.google.com/?q=Colombo+03+Sri+Lanka';
  const facebookUrl = settings?.facebookUrl || 'https://facebook.com';
  const instagramUrl = settings?.instagramUrl || 'https://instagram.com';
  const noticeText = settings?.noticeText || 'Product prices and availability may change. Please visit our supermarket to purchase products. Online ordering is not available.';

  return (
    <footer className="bg-forest-950 text-cream-200 border-t border-forest-800/80">
      {/* Physical In-Store Notice Bar */}
      <div className="bg-forest-900 border-b border-forest-800/50 py-4 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-full bg-gold/20 text-gold-400 shrink-0">
              <Store className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-semibold text-gold-300">In-Store Shopping Policy</h4>
              <p className="text-xs text-cream-300 max-w-2xl">{noticeText}</p>
            </div>
          </div>
          <a
            href={mapUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-forest-800 hover:bg-forest-700 text-gold-300 text-xs font-medium transition-colors shrink-0"
          >
            <MapPin className="w-3.5 h-3.5 text-gold-400" />
            <span>Open in Google Maps</span>
            <ExternalLink className="w-3 h-3 ml-0.5 opacity-70" />
          </a>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
          {/* Brand Column */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gold flex items-center justify-center text-forest-950 shadow-md">
                <Store className="w-6 h-6 stroke-[2.2]" />
              </div>
              <div>
                <span className="text-xl font-serif font-bold text-white tracking-tight">
                  {supermarketName}
                </span>
                <p className="text-[11px] uppercase tracking-wider text-gold-400 font-medium">
                  {tagline}
                </p>
              </div>
            </div>
            <p className="text-xs text-cream-300 leading-relaxed">
              Colombo&apos;s destination for fresh organic produce, artisanal baked goods, pantry staples, and imported gourmet foods. We take pride in delivering freshness, variety, and outstanding customer service.
            </p>
            <div className="pt-2 flex items-center gap-3">
              <a
                href={`https://wa.me/${cleanWhatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-full bg-[#25D366] text-white flex items-center justify-center hover:scale-110 transition-transform shadow"
                aria-label="WhatsApp"
              >
                <MessageCircle className="w-4 h-4 fill-white" />
              </a>
              <a
                href={facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-full bg-[#1877F2] text-white flex items-center justify-center hover:scale-110 transition-transform shadow font-bold text-xs"
                aria-label="Facebook"
              >
                f
              </a>
              <a
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-full bg-gradient-to-tr from-[#f09433] via-[#dc2743] to-[#bc1888] text-white flex items-center justify-center hover:scale-110 transition-transform shadow font-bold text-xs"
                aria-label="Instagram"
              >
                ig
              </a>
            </div>
          </div>

          {/* Quick Navigation */}
          <div>
            <h3 className="text-sm font-semibold tracking-wider uppercase text-gold-400 mb-4 flex items-center gap-2">
              <ChevronRight className="w-4 h-4 text-gold-400" />
              Quick Navigation
            </h3>
            <ul className="space-y-2.5 text-xs">
              <li>
                <Link href="/" className="hover:text-gold-300 transition-colors flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-forest-700" />
                  Home
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-gold-300 transition-colors flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-forest-700" />
                  About Us & Story
                </Link>
              </li>
              <li>
                <Link href="/products" className="hover:text-gold-300 transition-colors flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-forest-700" />
                  Product Catalogue
                </Link>
              </li>
              <li>
                <Link href="/offers" className="hover:text-gold-300 transition-colors flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-forest-700" />
                  Special Offers & Gallery
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-gold-300 transition-colors flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-forest-700" />
                  Contact & Store Location
                </Link>
              </li>
            </ul>
          </div>

          {/* Opening Hours & Shopping Notice */}
          <div>
            <h3 className="text-sm font-semibold tracking-wider uppercase text-gold-400 mb-4 flex items-center gap-2">
              <Clock className="w-4 h-4 text-gold-400" />
              Store Hours
            </h3>
            <div className="bg-forest-900/60 p-4 rounded-xl border border-forest-800/80 space-y-3">
              <div className="text-xs space-y-1">
                <span className="text-cream-400 font-medium block">Daily Opening Schedule:</span>
                <span className="text-gold-300 font-semibold text-sm block">{openingHours}</span>
                <span className="text-[11px] text-cream-300 block">Open 7 days a week, including public holidays.</span>
              </div>
              <div className="pt-2 border-t border-forest-800/80 text-[11px] text-cream-400 flex items-start gap-1.5">
                <HeartHandshake className="w-4 h-4 text-gold-400 shrink-0 mt-0.5" />
                <span>Dedicated customer assistance available at all service counters.</span>
              </div>
            </div>
          </div>

          {/* Contact Details */}
          <div>
            <h3 className="text-sm font-semibold tracking-wider uppercase text-gold-400 mb-4 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-gold-400" />
              Store Location
            </h3>
            <div className="space-y-3 text-xs text-cream-300">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-gold-400 shrink-0 mt-0.5" />
                <span>{address}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-gold-400 shrink-0" />
                <a href={`tel:${phone}`} className="hover:text-gold-300 transition-colors">
                  {phone}
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <MessageCircle className="w-4 h-4 text-[#25D366] shrink-0" />
                <a
                  href={`https://wa.me/${cleanWhatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#25D366] transition-colors"
                >
                  WhatsApp: {rawWhatsapp}
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-gold-400 shrink-0" />
                <a href={`mailto:${email}`} className="hover:text-gold-300 transition-colors">
                  {email}
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar: Copyright & Admin Link */}
        <div className="mt-12 pt-6 border-t border-forest-800/60 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-cream-400">
          <p>
            &copy; {new Date().getFullYear()} {supermarketName}. All rights reserved. Physical in-store product catalogue.
          </p>

          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1 text-[11px] text-cream-400">
              <ShieldCheck className="w-3.5 h-3.5 text-gold-400" />
              Certified Freshness & Quality
            </span>
            <span className="text-forest-700">|</span>
            <Link
              href="/admin/login"
              className="flex items-center gap-1.5 text-cream-300 hover:text-gold-400 transition-colors"
            >
              <Lock className="w-3 h-3 text-gold-400" />
              <span>Staff Login</span>
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

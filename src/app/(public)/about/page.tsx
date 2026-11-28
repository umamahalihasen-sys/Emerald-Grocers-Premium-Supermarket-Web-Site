import React from 'react';
import Link from 'next/link';
import { 
  Store, 
  Award, 
  Leaf, 
  HeartHandshake, 
  ShieldCheck, 
  Sparkles, 
  Clock, 
  MapPin, 
  CheckCircle2, 
  Phone,
  MessageCircle,
  ArrowRight
} from 'lucide-react';
import { prisma } from '@/lib/prisma';
import PurchaseNoticeBanner from '@/components/public/PurchaseNoticeBanner';

export const dynamic = 'force-dynamic';

export default async function AboutPage() {
  const [settings, galleryImages] = await Promise.all([
    prisma.siteSettings.findUnique({ where: { id: 'default' } }).catch(() => null),
    prisma.galleryImage.findMany({
      where: { isActive: true },
      take: 4,
      orderBy: { displayOrder: 'asc' },
    }).catch(() => []),
  ]);

  const supermarketName = settings?.supermarketName || 'Emerald Grocers';
  const aboutContent =
    settings?.aboutContent ||
    'Emerald Grocers was established with a singular vision: to bring freshness, superior quality, and unparalleled convenience to modern families. We partner with local organic farmers across the hill country and trusted global suppliers to ensure our aisles are filled with only the freshest produce, certified dairy, and everyday essentials. Our friendly in-store staff are committed to making every shopping trip pleasant and memorable.';
  const address = settings?.address || '142 Galle Road, Colombo 03, Sri Lanka';
  const openingHours = settings?.openingHours || 'Mon - Sun: 7:30 AM - 10:00 PM';
  const phone = settings?.phone || '+94 11 234 5678';
  const rawWhatsapp = settings?.whatsapp || '+94 77 123 4567';
  const cleanWhatsapp = rawWhatsapp.replace(/[^\d]/g, '');

  return (
    <div className="space-y-16 pb-20">
      {/* Hero Banner Header */}
      <section className="bg-forest-950 text-white py-16 lg:py-24 relative overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <img
            src="https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=1600"
            alt="About Store"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="max-w-3xl mx-auto">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-forest-800 text-gold-300 border border-gold-400/30 mb-4">
            <Sparkles className="w-3.5 h-3.5 text-gold-400" />
            Our Heritage & Story
          </span>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-white tracking-tight">
            About {supermarketName}
          </h1>
          <p className="mt-4 text-base sm:text-lg text-cream-200/90 leading-relaxed font-light">
            Dedicated to providing the highest standards of farm-fresh produce, exceptional quality foods, and personal customer service.
          </p>
          </div>
        </div>
      </section>

      {/* Purchase Notice Strip */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <PurchaseNoticeBanner
          customNotice={settings?.noticeText}
          phone={phone}
          openingHours={openingHours}
        />
      </div>

      {/* Main Background & Story */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <span className="text-xs font-bold uppercase tracking-wider text-forest-700 bg-cream-200 px-3 py-1 rounded-full">
              Our Journey
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-forest leading-tight">
              A Passion for Freshness & Wholesome Quality
            </h2>
            <div className="text-darkText/80 text-sm sm:text-base leading-relaxed space-y-4">
              <p>{aboutContent}</p>
              <p>
                From our daily delivered Nuwara Eliya vegetables and Ceylon artisanal tea to European specialty cheeses and freshly baked morning baguettes, we curate our catalogue with meticulous care. Every aisle reflects our insistence on purity, hygiene, and authenticity.
              </p>
            </div>

            <div className="pt-2 grid grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-white border border-cream-300 shadow-sm">
                <span className="text-2xl font-serif font-bold text-forest">100%</span>
                <p className="text-xs text-darkText/70 mt-1">Farm freshness check on every morning shipment</p>
              </div>
              <div className="p-4 rounded-xl bg-white border border-cream-300 shadow-sm">
                <span className="text-2xl font-serif font-bold text-forest">8+</span>
                <p className="text-xs text-darkText/70 mt-1">Fully stocked departments for every home need</p>
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="rounded-3xl overflow-hidden shadow-2xl border-4 border-white">
              <img
                src="https://images.unsplash.com/photo-1578916171728-46686eac8d58?auto=format&fit=crop&q=80&w=1000"
                alt="Supermarket interior"
                className="w-full h-[420px] object-cover"
              />
            </div>
            <div className="absolute -bottom-6 -left-6 bg-forest text-cream-100 p-5 rounded-2xl shadow-xl max-w-xs border border-forest-700 hidden sm:block">
              <div className="flex items-center gap-2 text-gold-300 text-xs font-bold uppercase tracking-wider mb-1">
                <ShieldCheck className="w-4 h-4 text-gold-400" />
                <span>Certified Store Standards</span>
              </div>
              <p className="text-xs text-cream-200">
                Temperature-controlled displays and rigorous daily inventory rotation for peak freshness.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Mission & Core Values */}
      <section className="bg-cream-100 py-16 border-y border-cream-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-forest-700 bg-cream-200 px-3 py-1 rounded-full">
              Our Pillars
            </span>
            <h2 className="text-3xl font-serif font-bold text-forest mt-2">
              Mission & Core Values
            </h2>
            <p className="text-sm text-darkText/70 mt-1">
              Guiding every interaction, shelf curation, and partner relationship.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-7 rounded-2xl bg-white border border-cream-300 shadow-sm">
              <div className="w-12 h-12 rounded-xl bg-forest-50 text-forest flex items-center justify-center mb-5">
                <Leaf className="w-6 h-6 text-forest" />
              </div>
              <h3 className="font-serif font-bold text-lg text-forest mb-2">Uncompromised Freshness</h3>
              <p className="text-xs sm:text-sm text-darkText/70 leading-relaxed">
                We believe great nutrition begins with fresh, unadulterated food. We never sacrifice quality for volume and hold suppliers to strict ethical standards.
              </p>
            </div>

            <div className="p-7 rounded-2xl bg-white border border-cream-300 shadow-sm">
              <div className="w-12 h-12 rounded-xl bg-gold-50 text-gold-700 flex items-center justify-center mb-5">
                <HeartHandshake className="w-6 h-6 text-gold-600" />
              </div>
              <h3 className="font-serif font-bold text-lg text-forest mb-2">Warm Customer Community</h3>
              <p className="text-xs sm:text-sm text-darkText/70 leading-relaxed">
                Supermarket shopping should be a pleasant, welcoming ritual. Our staff are always attentive, courteous, and eager to assist you with every bag and query.
              </p>
            </div>

            <div className="p-7 rounded-2xl bg-white border border-cream-300 shadow-sm">
              <div className="w-12 h-12 rounded-xl bg-forest-100 text-forest flex items-center justify-center mb-5">
                <Award className="w-6 h-6 text-forest" />
              </div>
              <h3 className="font-serif font-bold text-lg text-forest mb-2">Honest, Fair Pricing</h3>
              <p className="text-xs sm:text-sm text-darkText/70 leading-relaxed">
                We publish genuine, transparent prices on our website catalogue and honour fair, competitive pricing across both daily essentials and imported delicacies.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Customer Service & Store Experience */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-forest text-cream-100 p-8 sm:p-12 lg:p-16">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <div className="space-y-4">
              <span className="text-xs font-bold uppercase tracking-wider text-gold-300 bg-forest-800 px-3 py-1 rounded-full">
                Customer Experience
              </span>
              <h2 className="text-3xl sm:text-4xl font-serif font-bold text-white">
                Our In-Store Customer Service Promise
              </h2>
              <p className="text-sm text-cream-200/85 leading-relaxed">
                At {supermarketName}, we believe that in-person grocery shopping is an experience of touch, aroma, and human connection. That&apos;s why we have created spacious aisles, pristine displays, and convenient cashier lanes.
              </p>

              <ul className="space-y-3 pt-2 text-xs sm:text-sm text-cream-200">
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-gold-400 shrink-0" />
                  <span>Dedicated parking spaces directly in front of the store.</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-gold-400 shrink-0" />
                  <span>Special packaging assistance for fresh produce and delicate items.</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-gold-400 shrink-0" />
                  <span>Real-time WhatsApp helpline for item queries before you visit.</span>
                </li>
              </ul>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-end">
              <Link
                href="/products"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-gold hover:bg-gold-600 text-forest-950 font-bold text-sm shadow-lg transition-all"
              >
                <span>View Product Catalogue</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-forest-800 hover:bg-forest-700 text-cream-100 font-semibold text-sm border border-forest-600 transition-all"
              >
                <MapPin className="w-4 h-4 text-gold-400" />
                <span>Find Our Store</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Store Photographs Preview */}
      {galleryImages.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-forest-700 bg-cream-200 px-3 py-1 rounded-full">
                Inside Our Supermarket
              </span>
              <h2 className="text-2xl sm:text-3xl font-serif font-bold text-forest mt-2">
                A Glimpse into Emerald Grocers
              </h2>
            </div>
            <Link
              href="/offers"
              className="text-xs font-bold text-forest hover:text-gold-600 flex items-center gap-1"
            >
              <span>View Full Gallery</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {galleryImages.map((img: any) => (
              <div
                key={img.id}
                className="group relative h-48 sm:h-56 rounded-2xl overflow-hidden bg-cream-200 shadow-sm"
              >
                <img
                  src={img.imageUrl}
                  alt={img.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent flex items-end p-3">
                  <span className="text-xs font-medium text-white line-clamp-1">
                    {img.title}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

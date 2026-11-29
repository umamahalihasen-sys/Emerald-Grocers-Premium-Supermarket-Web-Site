import React from 'react';
import { 
  MapPin, 
  Phone, 
  MessageCircle, 
  Mail, 
  Clock, 
  ExternalLink,
  Store,
  Sparkles,
  ShieldCheck
} from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { safeQuery } from '@/lib/db-safe';
import { mockSettings } from '@/lib/mock-data';
import ContactForm from '@/components/public/ContactForm';
import PurchaseNoticeBanner from '@/components/public/PurchaseNoticeBanner';

export const dynamic = 'force-dynamic';

export default async function ContactPage() {
  const settings = await safeQuery(
    'contact:settings',
    prisma.siteSettings.findUnique({
      where: { id: 'default' },
    }),
    mockSettings
  );

  const supermarketName = settings?.supermarketName || 'Emerald Grocers';
  const address = settings?.address || '142 Galle Road, Colombo 03, Sri Lanka';
  const openingHours = settings?.openingHours || 'Mon - Sun: 7:30 AM - 10:00 PM';
  const phone = settings?.phone || '+94 11 234 5678';
  const rawWhatsapp = settings?.whatsapp || '+94 77 123 4567';
  const cleanWhatsapp = rawWhatsapp.replace(/[^\d]/g, '');
  const email = settings?.email || 'info@emeraldgrocers.lk';
  const mapUrl = settings?.mapUrl || 'https://maps.google.com/?q=6.9034,79.8530';

  return (
    <div className="pb-20 space-y-16">
      {/* Page Header */}
      <section className="bg-forest-950 text-white py-14 lg:py-18 relative overflow-hidden">
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="max-w-3xl mx-auto">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-forest-800 text-gold-300 border border-gold-400/30 mb-3">
              <MapPin className="w-3.5 h-3.5 text-gold-400" />
              Physical Supermarket Location & Help Desk
            </span>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-white tracking-tight">
              Contact & Visit Our Store
            </h1>
            <p className="mt-3 text-sm sm:text-base text-cream-200/90 leading-relaxed font-light">
              We are conveniently located on Galle Road, Colombo 03. Call our store, chat with us on WhatsApp, or send an enquiry message.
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

      {/* Store Location & Contact Details + Contact Form */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Store Info Cards (Left 5 Cols) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-forest text-cream-100 rounded-3xl p-6 sm:p-8 space-y-6 shadow-md border border-forest-800">
              <div className="border-b border-forest-800/80 pb-4">
                <span className="text-xs uppercase tracking-wider text-gold-400 font-bold block mb-1">
                  Store Details
                </span>
                <h3 className="text-2xl font-serif font-bold text-white">
                  {supermarketName}
                </h3>
              </div>

              <div className="space-y-4 text-xs sm:text-sm text-cream-200">
                <div className="flex items-start gap-3.5">
                  <div className="p-2.5 rounded-xl bg-forest-800 text-gold-400 shrink-0 mt-0.5">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <strong className="block text-white font-medium">Physical Address</strong>
                    <span>{address}</span>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="p-2.5 rounded-xl bg-forest-800 text-gold-400 shrink-0 mt-0.5">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div>
                    <strong className="block text-white font-medium">Daily Store Hours</strong>
                    <span>{openingHours}</span>
                    <span className="text-[11px] text-cream-300 block">Open on all Saturdays, Sundays & Mercantile holidays</span>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="p-2.5 rounded-xl bg-forest-800 text-gold-400 shrink-0 mt-0.5">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <strong className="block text-white font-medium">Direct Telephone</strong>
                    <a href={`tel:${phone}`} className="hover:text-gold-300 transition-colors">
                      {phone}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="p-2.5 rounded-xl bg-forest-800 text-[#25D366] shrink-0 mt-0.5">
                    <MessageCircle className="w-5 h-5" />
                  </div>
                  <div>
                    <strong className="block text-white font-medium">WhatsApp Customer Desk</strong>
                    <a
                      href={`https://wa.me/${cleanWhatsapp}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#25D366] hover:underline"
                    >
                      {rawWhatsapp}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="p-2.5 rounded-xl bg-forest-800 text-gold-400 shrink-0 mt-0.5">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <strong className="block text-white font-medium">Official Email</strong>
                    <a href={`mailto:${email}`} className="hover:text-gold-300 transition-colors">
                      {email}
                    </a>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex flex-col sm:flex-row gap-3">
                <a
                  href={`https://wa.me/${cleanWhatsapp}?text=Hello%20Emerald%20Grocers`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#25D366] hover:bg-[#20ba59] text-white font-semibold text-xs shadow transition-colors"
                >
                  <MessageCircle className="w-4 h-4 fill-white" />
                  <span>Chat on WhatsApp</span>
                </a>

                <a
                  href={mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-forest-800 hover:bg-forest-700 text-gold-300 font-semibold text-xs border border-forest-700 transition-colors"
                >
                  <MapPin className="w-4 h-4 text-gold-400" />
                  <span>Google Maps</span>
                  <ExternalLink className="w-3 h-3 opacity-70" />
                </a>
              </div>
            </div>

            {/* Parking & In-Store Reminder box */}
            <div className="p-5 rounded-2xl bg-cream-100 border border-cream-300 text-xs text-darkText/80 space-y-2">
              <div className="flex items-center gap-2 font-bold text-forest">
                <Store className="w-4 h-4 text-gold-600" />
                <span>Visiting In Person</span>
              </div>
              <p className="leading-relaxed">
                Free customer parking spaces are available directly on the store premises. All major credit and debit cards and cash payments are accepted at checkout.
              </p>
            </div>
          </div>

          {/* Contact Form (Right 7 Cols) */}
          <div className="lg:col-span-7">
            <ContactForm />
          </div>
        </div>
      </div>

      {/* Google Maps Location Embed Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl overflow-hidden border border-cream-300 shadow-md bg-white">
          <div className="p-4 sm:p-5 bg-cream-100 border-b border-cream-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <MapPin className="w-5 h-5 text-forest" />
              <div>
                <h4 className="text-sm font-bold text-forest">Interactive Store Map</h4>
                <p className="text-xs text-darkText/65">{address}</p>
              </div>
            </div>
            <a
              href={mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-forest text-white text-xs font-semibold hover:bg-forest-800 transition-colors"
            >
              <span>Open in Google Maps App</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          {/* Clean Google Maps Embed iframe */}
          <div className="h-80 sm:h-96 w-full bg-cream-200">
            <iframe
              title="Emerald Grocers Location Map"
              src="https://maps.google.com/maps?q=Colombo%2003%20Galle%20Road&t=&z=15&ie=UTF8&iwloc=&output=embed"
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen={false}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </section>
    </div>
  );
}

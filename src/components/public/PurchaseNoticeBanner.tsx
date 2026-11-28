import React from 'react';
import { Store, MapPin, Clock, Phone } from 'lucide-react';

interface PurchaseNoticeBannerProps {
  customNotice?: string;
  phone?: string;
  openingHours?: string;
}

export default function PurchaseNoticeBanner({
  customNotice,
  phone = '+94 11 234 5678',
  openingHours = 'Mon - Sun: 7:30 AM - 10:00 PM',
}: PurchaseNoticeBannerProps) {
  const notice =
    customNotice ||
    'Product prices and availability may change. Please visit our supermarket to purchase products. Online ordering is not available.';

  return (
    <div className="rounded-2xl bg-gradient-to-r from-cream-200 via-cream-100 to-cream-200 border border-gold-300/60 p-5 shadow-sm text-darkText">
      <div className="flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3.5">
          <div className="p-3 rounded-xl bg-forest text-gold-300 shrink-0 shadow">
            <Store className="w-6 h-6" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-forest uppercase tracking-wider flex items-center gap-1.5">
              <span>Customer In-Store Purchase Notice</span>
            </h4>
            <p className="text-xs sm:text-sm text-darkText/80 font-medium mt-0.5 max-w-3xl leading-relaxed">
              {notice}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0 text-xs text-forest font-semibold">
          <div className="flex items-center gap-1.5 bg-white/80 px-3 py-1.5 rounded-lg border border-cream-300">
            <Clock className="w-3.5 h-3.5 text-gold-600" />
            <span>{openingHours}</span>
          </div>
          <a
            href={`tel:${phone}`}
            className="flex items-center gap-1.5 bg-forest text-cream-100 hover:bg-forest-800 px-3 py-1.5 rounded-lg transition-colors shadow-sm"
          >
            <Phone className="w-3.5 h-3.5 text-gold-300" />
            <span>Call Store</span>
          </a>
        </div>
      </div>
    </div>
  );
}

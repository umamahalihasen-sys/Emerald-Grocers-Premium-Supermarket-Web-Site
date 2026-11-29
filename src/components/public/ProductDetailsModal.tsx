'use client';

import React from 'react';
import { 
  X, 
  MapPin, 
  Store, 
  CheckCircle2, 
  AlertCircle, 
  Sparkles, 
  Tag, 
  Clock, 
  Phone,
  MessageCircle,
  ShieldCheck
} from 'lucide-react';
import { Product } from '@/types';
import { formatPrice, calculateDiscount } from '@/lib/utils';

interface ProductDetailsModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
  whatsapp?: string;
}

export default function ProductDetailsModal({
  product,
  isOpen,
  onClose,
  whatsapp = '+94 77 123 4567',
}: ProductDetailsModalProps) {
  if (!isOpen || !product) return null;

  const isAvailable = product.availabilityStatus === 'Available';
  const discount = product.previousPrice
    ? calculateDiscount(product.previousPrice, product.price)
    : 0;
  const cleanWhatsapp = whatsapp.replace(/[^\d]/g, '');

  return (
    <div 
      className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-start sm:items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl max-h-[calc(100dvh-1.5rem)] sm:max-h-[calc(100dvh-3rem)] overflow-y-auto bg-white rounded-2xl shadow-2xl border border-cream-300 text-darkText my-0 sm:my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-2 rounded-full bg-cream-100 hover:bg-cream-200 text-darkText/70 hover:text-darkText transition-colors shadow-sm"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 sm:grid-cols-2">
          {/* Image Column */}
          <div className="relative h-48 sm:h-full sm:min-h-[300px] bg-cream-50 flex items-center justify-center overflow-hidden border-b sm:border-b-0 sm:border-r border-cream-200">
            {product.imageUrl ? (
              <img
                src={product.imageUrl}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="flex flex-col items-center justify-center text-forest-700/50 p-6">
                <Store className="w-16 h-16 mb-2" />
                <span className="text-xs">Product Image</span>
              </div>
            )}

            {/* Badges on image */}
            <div className="absolute top-3 left-3 flex flex-col gap-1.5">
              {product.isFeatured && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-forest text-gold-300 shadow">
                  <Sparkles className="w-3 h-3 text-gold-400" />
                  Featured
                </span>
              )}
              {discount > 0 && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-gold text-forest-950 shadow">
                  <Tag className="w-3 h-3" />
                  {discount}% OFF
                </span>
              )}
            </div>
          </div>

          {/* Details Column */}
          <div className="p-6 sm:p-7 flex flex-col justify-between space-y-4">
            <div>
              {/* Category pill */}
              <span className="text-xs font-semibold uppercase tracking-wider text-forest-700 bg-cream-200 px-2.5 py-1 rounded-md">
                {product.category?.name || 'General Product'}
              </span>

              {/* Title */}
              <h3 className="mt-2 text-xl sm:text-2xl font-serif font-bold text-darkText">
                {product.name}
              </h3>

              {/* Price section */}
              <div className="mt-3 flex items-baseline gap-3">
                <span className="text-2xl font-bold text-forest">
                  {formatPrice(product.price)}
                </span>
                {product.previousPrice && Number(product.previousPrice) > Number(product.price) && (
                  <span className="text-sm text-slate-400 line-through">
                    {formatPrice(product.previousPrice)}
                  </span>
                )}
              </div>

              {/* Availability Status */}
              <div className="mt-3 flex items-center gap-2">
                {isAvailable ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    Available In Store
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                    <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
                    Currently Unavailable
                  </span>
                )}
              </div>

              {/* Description */}
              <div className="mt-4 pt-4 border-t border-cream-200">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-darkText/60 mb-1">
                  Product Description
                </h4>
                <p className="text-sm text-darkText/80 leading-relaxed">
                  {product.description ||
                    'Premium quality grocery selection hand-picked for our in-store customers. Visit our supermarket to view fresh batches.'}
                </p>
              </div>
            </div>

            {/* Mandatory In-Store Purchase Notice Box */}
            <div className="pt-4 border-t border-cream-200 space-y-3">
              <div className="p-3.5 rounded-xl bg-cream-100 border border-cream-300 text-xs text-darkText/80 space-y-1">
                <div className="flex items-center gap-1.5 font-bold text-forest">
                  <MapPin className="w-4 h-4 text-gold" />
                  <span>Physical In-Store Purchase Notice</span>
                </div>
                <p className="leading-snug text-darkText/80">
                  Product prices and availability may change. Please visit our supermarket to purchase products. Online ordering is not available.
                </p>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-2 gap-2 pt-1">
                <a
                  href={`https://wa.me/${cleanWhatsapp}?text=Hello%20Emerald%20Grocers,%20is%20${encodeURIComponent(product.name)}%20currently%20in%20stock?`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#25D366] hover:bg-[#20ba59] text-white text-xs font-semibold shadow transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5 fill-white" />
                  <span>Ask on WhatsApp</span>
                </a>

                <button
                  onClick={onClose}
                  className="flex items-center justify-center px-3 py-2.5 rounded-xl bg-forest hover:bg-forest-800 text-white text-xs font-semibold shadow transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

'use client';

import React, { useState } from 'react';
import { Sparkles, Tag, Eye, CheckCircle2, AlertCircle, Store } from 'lucide-react';
import { Product } from '@/types';
import { formatPrice, calculateDiscount } from '@/lib/utils';
import ProductDetailsModal from './ProductDetailsModal';

interface ProductCardProps {
  product: Product;
  whatsapp?: string;
}

export default function ProductCard({ product, whatsapp }: ProductCardProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const isAvailable = product.availabilityStatus === 'Available';
  const discount = product.previousPrice
    ? calculateDiscount(product.previousPrice, product.price)
    : 0;

  return (
    <>
      <div className="group bg-white rounded-2xl border border-cream-300 hover:border-gold-300/80 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between overflow-hidden">
        {/* Image & Badges */}
        <div 
          onClick={() => setModalOpen(true)}
          className="relative h-48 sm:h-52 w-full bg-cream-50 overflow-hidden cursor-pointer"
        >
          {product.imageUrl ? (
            <img
              src={product.imageUrl}
              alt={product.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-forest-700/40">
              <Store className="w-12 h-12 mb-1" />
              <span className="text-xs">Emerald Grocers</span>
            </div>
          )}

          {/* Floating Badges */}
          <div className="absolute top-2.5 left-2.5 flex flex-col gap-1 z-10">
            {product.isFeatured && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-forest text-gold-300 shadow-sm">
                <Sparkles className="w-3 h-3 text-gold-400" />
                Featured
              </span>
            )}
            {discount > 0 && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-gold text-forest-950 shadow-sm">
                <Tag className="w-3 h-3" />
                {discount}% OFF
              </span>
            )}
          </div>

          {/* Quick View Overlay Button */}
          <div className="absolute inset-0 bg-forest-950/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
            <span className="px-3 py-1.5 rounded-full bg-white/95 text-forest text-xs font-semibold shadow-md flex items-center gap-1.5 transform translate-y-2 group-hover:translate-y-0 transition-all">
              <Eye className="w-3.5 h-3.5" />
              Quick View
            </span>
          </div>
        </div>

        {/* Content */}
        <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
          <div>
            {/* Category */}
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-forest-700 bg-cream-200 px-2 py-0.5 rounded">
                {product.category?.name || 'Produce'}
              </span>

              {/* Status Indicator */}
              {isAvailable ? (
                <span className="text-[11px] font-medium text-emerald-700 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                  Available
                </span>
              ) : (
                <span className="text-[11px] font-medium text-amber-700 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3 text-amber-600" />
                  Unavailable
                </span>
              )}
            </div>

            {/* Product Name */}
            <h4 
              onClick={() => setModalOpen(true)}
              className="font-serif font-bold text-darkText text-base line-clamp-2 hover:text-forest transition-colors cursor-pointer"
              title={product.name}
            >
              {product.name}
            </h4>

            {/* Description Snippet */}
            {product.description && (
              <p className="mt-1 text-xs text-darkText/65 line-clamp-2 leading-relaxed">
                {product.description}
              </p>
            )}
          </div>

          {/* Price & Action */}
          <div className="mt-4 pt-3 border-t border-cream-200 flex items-center justify-between gap-2">
            <div>
              <div className="text-base sm:text-lg font-bold text-forest">
                {formatPrice(product.price)}
              </div>
              {product.previousPrice && Number(product.previousPrice) > Number(product.price) && (
                <div className="text-[11px] text-slate-400 line-through">
                  {formatPrice(product.previousPrice)}
                </div>
              )}
            </div>

            <button
              onClick={() => setModalOpen(true)}
              className="px-3 py-1.5 rounded-lg bg-cream-200 hover:bg-forest hover:text-white text-forest text-xs font-semibold transition-all flex items-center gap-1.5 shadow-sm"
              aria-label={`View details of ${product.name}`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Details</span>
            </button>
          </div>
        </div>
      </div>

      <ProductDetailsModal
        product={product}
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        whatsapp={whatsapp}
      />
    </>
  );
}

import React from 'react';
import Link from 'next/link';
import { ArrowRight, ShoppingBag } from 'lucide-react';
import { Category } from '@/types';

interface CategoryCardProps {
  category: Category;
}

export default function CategoryCard({ category }: CategoryCardProps) {
  return (
    <Link
      href={`/products?category=${encodeURIComponent(category.slug)}`}
      className="group relative rounded-2xl overflow-hidden bg-white border border-cream-300 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col h-full transform hover:-translate-y-1"
    >
      {/* Category Image */}
      <div className="relative h-40 sm:h-48 w-full bg-cream-100 overflow-hidden">
        {category.imageUrl ? (
          <img
            src={category.imageUrl}
            alt={category.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-cream-200 text-forest-700/50">
            <ShoppingBag className="w-12 h-12" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
        
        {/* Count Pill if available */}
        {category._count?.products !== undefined && (
          <span className="absolute top-3 right-3 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-white/90 text-forest shadow">
            {category._count.products} Products
          </span>
        )}

        <div className="absolute bottom-3 left-4 right-4">
          <h3 className="text-lg font-serif font-bold text-white group-hover:text-gold-300 transition-colors">
            {category.name}
          </h3>
        </div>
      </div>

      {/* Description & Action */}
      <div className="p-4 flex-1 flex flex-col justify-between bg-white">
        <p className="text-xs text-darkText/70 line-clamp-2 leading-relaxed">
          {category.description || `Browse our fresh and curated selection of ${category.name.toLowerCase()}.`}
        </p>

        <div className="mt-3 pt-2.5 border-t border-cream-100 flex items-center justify-between text-xs font-semibold text-forest group-hover:text-gold-600 transition-colors">
          <span>Explore Category</span>
          <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
        </div>
      </div>
    </Link>
  );
}

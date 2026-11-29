'use client';

import React, { useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { 
  Search, 
  Filter, 
  ArrowUpDown, 
  X, 
  ShoppingBag, 
  Sparkles, 
  CheckCircle2, 
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  RotateCcw
} from 'lucide-react';
import { Product, Category } from '@/types';
import ProductCard from './ProductCard';
import PurchaseNoticeBanner from './PurchaseNoticeBanner';

interface ProductCatalogueClientProps {
  initialProducts: Product[];
  categories: Category[];
  totalProductsCount: number;
  settingsNotice?: string;
  whatsapp?: string;
}

export default function ProductCatalogueClient({
  initialProducts,
  categories,
  totalProductsCount,
  settingsNotice,
  whatsapp = '+94 77 123 4567',
}: ProductCatalogueClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  // URL state
  const initialSearch = searchParams.get('search') || '';
  const initialCategory = searchParams.get('category') || 'all';
  const initialSort = searchParams.get('sort') || 'newest';
  const initialFeatured = searchParams.get('featured') === 'true';

  // Client states
  const [search, setSearch] = useState(initialSearch);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedSort, setSelectedSort] = useState(initialSort);
  const [onlyFeatured, setOnlyFeatured] = useState(initialFeatured);
  const [availabilityFilter, setAvailabilityFilter] = useState<'all' | 'available' | 'unavailable'>('all');

  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [isLoading, setIsLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(Math.ceil(totalProductsCount / 12) || 1);
  const [totalCount, setTotalCount] = useState(totalProductsCount);

  // Fetch filtered products from API
  const fetchProducts = async (currentPage = 1) => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (selectedCategory && selectedCategory !== 'all') params.set('category', selectedCategory);
      if (selectedSort) params.set('sort', selectedSort);
      if (onlyFeatured) params.set('featured', 'true');
      if (availabilityFilter === 'available') params.set('available', 'true');
      if (availabilityFilter === 'unavailable') params.set('available', 'false');
      params.set('page', currentPage.toString());
      params.set('limit', '12');

      const res = await fetch(`/api/products?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setProducts(data.products || []);
        setTotalPages(data.pagination?.totalPages || 1);
        setTotalCount(data.pagination?.totalCount || 0);
        setPage(currentPage);
      }
    } catch (err) {
      console.error('Error fetching filtered products:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // Debounced search trigger
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchProducts(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [search, selectedCategory, selectedSort, onlyFeatured, availabilityFilter]);

  const handleResetFilters = () => {
    setSearch('');
    setSelectedCategory('all');
    setSelectedSort('newest');
    setOnlyFeatured(false);
    setAvailabilityFilter('all');
    setPage(1);
  };

  const hasActiveFilters =
    search.trim() !== '' ||
    selectedCategory !== 'all' ||
    selectedSort !== 'newest' ||
    onlyFeatured ||
    availabilityFilter !== 'all';

  return (
    <div className="space-y-8">
      {/* Search and Filters Bar */}
      <div className="bg-white rounded-2xl p-5 sm:p-6 border border-cream-300 shadow-sm space-y-5">
        {/* Top row: Search input & Sort selector */}
        <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
          {/* Search bar */}
          <div className="relative flex-1">
            <Search className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-darkText/40" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search in-store products (e.g. Ceylon tea, Hass avocado, sourdough)..."
              className="w-full pl-11 pr-10 py-3 rounded-xl bg-cream-50 border border-cream-300 focus:outline-none focus:border-forest text-sm text-darkText placeholder-darkText/45 transition-colors"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-darkText/40 hover:text-darkText"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Sort dropdown */}
          <div className="flex items-center gap-2 shrink-0 w-full md:w-auto">
            <ArrowUpDown className="w-4 h-4 text-forest shrink-0" />
            <select
              value={selectedSort}
              onChange={(e) => setSelectedSort(e.target.value)}
              className="w-full md:w-auto px-3.5 py-3 rounded-xl bg-cream-50 border border-cream-300 text-xs sm:text-sm font-medium text-darkText focus:outline-none focus:border-forest cursor-pointer"
            >
              <option value="newest">Sort: Newest Products</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="name-asc">Name: A to Z</option>
            </select>
          </div>
        </div>

        {/* Category Pills Navigation */}
        <div className="space-y-2 pt-2 border-t border-cream-200">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-forest-700">
              Department Categories:
            </span>
            {hasActiveFilters && (
              <button
                onClick={handleResetFilters}
                className="text-xs text-rose-600 hover:text-rose-700 flex items-center gap-1 font-semibold"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Clear All Filters</span>
              </button>
            )}
          </div>

          <div className="flex gap-2 overflow-x-auto pb-1 snap-x snap-mandatory [&::-webkit-scrollbar]:hidden">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`px-3.5 py-2 sm:py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 snap-start ${
                selectedCategory === 'all'
                  ? 'bg-forest text-white shadow'
                  : 'bg-cream-100 text-darkText/80 hover:bg-cream-200'
              }`}
            >
              All Categories ({totalProductsCount})
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.slug)}
                className={`px-3.5 py-2 sm:py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 snap-start transition-all ${
                  selectedCategory === cat.slug
                    ? 'bg-forest text-white shadow'
                    : 'bg-cream-100 text-darkText/80 hover:bg-cream-200'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Additional Filters: Featured and Availability */}
        <div className="flex flex-wrap items-center gap-3 pt-2 text-xs font-medium">
          <span className="text-darkText/60">Quick Filter:</span>
          
          <button
            onClick={() => setOnlyFeatured(!onlyFeatured)}
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border transition-all ${
              onlyFeatured
                ? 'bg-gold-50 border-gold text-forest-950 font-bold'
                : 'bg-white border-cream-300 text-darkText/75 hover:bg-cream-50'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-gold-600" />
            <span>Featured Only</span>
          </button>

          <button
            onClick={() => setAvailabilityFilter(availabilityFilter === 'available' ? 'all' : 'available')}
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border transition-all ${
              availabilityFilter === 'available'
                ? 'bg-emerald-50 border-emerald-500 text-emerald-800 font-bold'
                : 'bg-white border-cream-300 text-darkText/75 hover:bg-cream-50'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>Available In Store Only</span>
          </button>
        </div>
      </div>

      {/* Catalogue Header / Result Count */}
      <div className="flex items-center justify-between text-xs sm:text-sm text-darkText/70 px-1">
        <span>
          Showing <strong className="text-forest">{products.length}</strong> of{' '}
          <strong className="text-forest">{totalCount}</strong> products in catalogue
        </span>
        {isLoading && (
          <span className="text-xs text-gold-600 font-semibold animate-pulse">
            Updating catalogue...
          </span>
        )}
      </div>

      {/* Products Grid */}
      {products.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {products.map((prod) => (
            <ProductCard key={prod.id} product={prod} whatsapp={whatsapp} />
          ))}
        </div>
      ) : (
        /* Empty State */
        <div className="text-center py-16 px-4 bg-white rounded-3xl border border-cream-300 shadow-sm max-w-xl mx-auto space-y-4">
          <div className="w-16 h-16 rounded-full bg-cream-100 text-forest mx-auto flex items-center justify-center">
            <ShoppingBag className="w-8 h-8 text-forest-600" />
          </div>
          <h3 className="text-xl font-serif font-bold text-forest">
            No Matching Products Found
          </h3>
          <p className="text-xs sm:text-sm text-darkText/70 max-w-md mx-auto leading-relaxed">
            We couldn&apos;t find any grocery items matching your current search or filter criteria. Try clearing filters or searching for another keyword.
          </p>
          <button
            onClick={handleResetFilters}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-forest text-white text-xs font-semibold hover:bg-forest-800 transition-colors shadow"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset Catalogue Filters</span>
          </button>
        </div>
      )}

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-6">
          <button
            onClick={() => fetchProducts(page - 1)}
            disabled={page <= 1 || isLoading}
            className="p-2 rounded-xl bg-white border border-cream-300 text-darkText/70 hover:text-darkText hover:border-forest disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            aria-label="Previous page"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <span className="px-4 py-2 rounded-xl bg-cream-100 text-xs font-semibold text-forest">
            Page {page} of {totalPages}
          </span>

          <button
            onClick={() => fetchProducts(page + 1)}
            disabled={page >= totalPages || isLoading}
            className="p-2 rounded-xl bg-white border border-cream-300 text-darkText/70 hover:text-darkText hover:border-forest disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            aria-label="Next page"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      )}

      {/* Mandatory In-Store Shopping Reminder */}
      <div className="pt-4">
        <PurchaseNoticeBanner customNotice={settingsNotice} />
      </div>
    </div>
  );
}

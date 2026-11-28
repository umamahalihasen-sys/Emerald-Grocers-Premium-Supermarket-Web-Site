'use client';

import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  X, 
  Upload, 
  ShoppingBag, 
  CheckCircle2, 
  AlertCircle, 
  Sparkles,
  Loader2,
  ChevronLeft,
  ChevronRight,
  Filter,
  ArrowUpDown
} from 'lucide-react';
import { Product, Category } from '@/types';
import { formatPrice, formatDate } from '@/lib/utils';

interface ProductManagementClientProps {
  initialProducts: Product[];
  categories: Category[];
  totalProductsCount: number;
}

export default function ProductManagementClient({
  initialProducts,
  categories,
  totalProductsCount,
}: ProductManagementClientProps) {
  const searchParams = useSearchParams();
  const editParam = searchParams.get('edit');
  const actionParam = searchParams.get('action');

  // State
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(Math.ceil(totalProductsCount / 10) || 1);
  const [totalCount, setTotalCount] = useState(totalProductsCount);
  const [isLoading, setIsLoading] = useState(false);

  // Modal states
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [successToast, setSuccessToast] = useState('');

  // Delete confirmation modal state
  const [deletingProduct, setDeletingProduct] = useState<Product | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Form Fields
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [previousPrice, setPreviousPrice] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [availabilityStatus, setAvailabilityStatus] = useState<'Available' | 'Currently Unavailable'>('Available');
  const [isFeatured, setIsFeatured] = useState(false);
  const [isActive, setIsActive] = useState(true);
  const [isUploading, setIsUploading] = useState(false);

  // Fetch products
  const fetchProducts = async (currentPage = 1) => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (selectedCategory && selectedCategory !== 'all') params.set('categoryId', selectedCategory);
      params.set('page', currentPage.toString());
      params.set('limit', '10');
      params.set('admin', 'true');

      const res = await fetch(`/api/products?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setProducts(data.products || []);
        setTotalPages(data.pagination?.totalPages || 1);
        setTotalCount(data.pagination?.totalCount || 0);
        setPage(currentPage);
      }
    } catch (err) {
      console.error('Error fetching admin products:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchProducts(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search, selectedCategory]);

  // Open modal if URL queries exist
  useEffect(() => {
    if (actionParam === 'new') {
      openAddModal();
    } else if (editParam) {
      const target = products.find((p) => p.id === editParam);
      if (target) {
        openEditModal(target);
      }
    }
  }, [actionParam, editParam, products]);

  const openAddModal = () => {
    setEditingProduct(null);
    setName('');
    setDescription('');
    setPrice('');
    setPreviousPrice('');
    setCategoryId(categories[0]?.id || '');
    setImageUrl('');
    setAvailabilityStatus('Available');
    setIsFeatured(false);
    setIsActive(true);
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (prod: Product) => {
    setEditingProduct(prod);
    setName(prod.name);
    setDescription(prod.description || '');
    setPrice(prod.price.toString());
    setPreviousPrice(prod.previousPrice ? prod.previousPrice.toString() : '');
    setCategoryId(prod.categoryId);
    setImageUrl(prod.imageUrl || '');
    setAvailabilityStatus((prod.availabilityStatus as any) || 'Available');
    setIsFeatured(prod.isFeatured);
    setIsActive(prod.isActive);
    setFormError('');
    setModalOpen(true);
  };

  // Image upload handler
  const handleImageFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setFormError('');

    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to upload image.');
      }

      setImageUrl(data.url);
    } catch (err: any) {
      setFormError(err.message || 'Image upload failed.');
    } finally {
      setIsUploading(false);
    }
  };

  // Form Submit (Create or Update)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!name.trim()) {
      setFormError('Product name is required.');
      return;
    }

    if (!price || isNaN(Number(price)) || Number(price) < 0) {
      setFormError('Valid positive price in LKR is required.');
      return;
    }

    if (!categoryId) {
      setFormError('Please select a category.');
      return;
    }

    setIsSubmitting(true);

    try {
      const payload = {
        name: name.trim(),
        description: description.trim() || null,
        price: Number(price),
        previousPrice: previousPrice ? Number(previousPrice) : null,
        categoryId,
        imageUrl: imageUrl || null,
        availabilityStatus,
        isFeatured,
        isActive,
      };

      const url = editingProduct ? `/api/products/${editingProduct.id}` : '/api/products';
      const method = editingProduct ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to save product.');
      }

      setModalOpen(false);
      setSuccessToast(editingProduct ? 'Product updated successfully!' : 'New product created successfully!');
      setTimeout(() => setSuccessToast(''), 4000);
      fetchProducts(page);
    } catch (err: any) {
      setFormError(err.message || 'An error occurred.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Delete product handler
  const confirmDelete = async () => {
    if (!deletingProduct) return;
    setIsDeleting(true);

    try {
      const res = await fetch(`/api/products/${deletingProduct.id}`, {
        method: 'DELETE',
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to delete product.');
      }

      setDeletingProduct(null);
      setSuccessToast('Product removed from catalogue.');
      setTimeout(() => setSuccessToast(''), 4000);
      fetchProducts(page);
    } catch (err: any) {
      alert(err.message || 'Could not delete product.');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Toast message */}
      {successToast && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs sm:text-sm flex items-center gap-2 shadow animate-in slide-in-from-top duration-200">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{successToast}</span>
        </div>
      )}

      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-cream-300 shadow-sm">
        <div>
          <h1 className="text-2xl font-serif font-bold text-forest">
            Product Management
          </h1>
          <p className="text-xs text-darkText/70 mt-1">
            Add, update prices, manage availability, and organize supermarket products.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-forest hover:bg-forest-800 text-white font-semibold text-xs shadow-md transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4 text-gold-300" />
          <span>Add New Product</span>
        </button>
      </div>

      {/* Filter and Search controls */}
      <div className="bg-white p-4 rounded-2xl border border-cream-300 shadow-sm flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-darkText/40" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products by name or description..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-cream-50 border border-cream-300 text-xs sm:text-sm focus:outline-none focus:border-forest text-darkText placeholder-darkText/40"
          />
        </div>

        <div className="flex items-center gap-3">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-2.5 rounded-xl bg-cream-50 border border-cream-300 text-xs font-semibold text-darkText focus:outline-none focus:border-forest cursor-pointer"
          >
            <option value="all">All Departments ({categories.length})</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-2xl border border-cream-300 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-darkText">
            <thead>
              <tr className="bg-cream-100/70 border-b border-cream-200 text-darkText/70 uppercase tracking-wider text-[11px] font-semibold">
                <th className="py-3 px-4">Item</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Selling Price</th>
                <th className="py-3 px-4">Previous Price</th>
                <th className="py-3 px-4">Availability</th>
                <th className="py-3 px-4">Featured</th>
                <th className="py-3 px-4">Created Date</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cream-100">
              {products.length > 0 ? (
                products.map((p) => (
                  <tr key={p.id} className="hover:bg-cream-50/70 transition-colors">
                    {/* Thumbnail & Name */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-lg overflow-hidden bg-cream-100 border border-cream-200 shrink-0">
                          {p.imageUrl ? (
                            <img
                              src={p.imageUrl}
                              alt={p.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-forest-700/40">
                              <ShoppingBag className="w-5 h-5" />
                            </div>
                          )}
                        </div>
                        <div className="truncate max-w-[220px]">
                          <span className="font-bold text-darkText block truncate" title={p.name}>
                            {p.name}
                          </span>
                          <span className="text-[10px] text-darkText/50 block font-mono">
                            /{p.slug}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Category */}
                    <td className="py-3.5 px-4 font-medium text-darkText/80">
                      <span className="bg-cream-200 px-2 py-0.5 rounded text-[11px]">
                        {p.category?.name || 'General'}
                      </span>
                    </td>

                    {/* Current Price */}
                    <td className="py-3.5 px-4 font-bold text-forest text-sm">
                      {formatPrice(p.price)}
                    </td>

                    {/* Previous Price */}
                    <td className="py-3.5 px-4 text-darkText/60">
                      {p.previousPrice ? (
                        <span className="line-through text-slate-400">
                          {formatPrice(p.previousPrice)}
                        </span>
                      ) : (
                        <span className="text-darkText/30">-</span>
                      )}
                    </td>

                    {/* Availability */}
                    <td className="py-3.5 px-4">
                      {p.availabilityStatus === 'Available' ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          Available
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                          <AlertCircle className="w-3 h-3 text-amber-600" />
                          Unavailable
                        </span>
                      )}
                    </td>

                    {/* Featured */}
                    <td className="py-3.5 px-4">
                      {p.isFeatured ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-gold-50 text-gold-800 border border-gold-300">
                          <Sparkles className="w-3 h-3 text-gold-600" />
                          Featured
                        </span>
                      ) : (
                        <span className="text-darkText/40 text-[11px]">No</span>
                      )}
                    </td>

                    {/* Created Date */}
                    <td className="py-3.5 px-4 text-darkText/60 text-[11px]">
                      {formatDate(p.createdAt)}
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => openEditModal(p)}
                          className="p-1.5 rounded-lg bg-cream-100 hover:bg-forest hover:text-white text-forest transition-colors"
                          title="Edit Product"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setDeletingProduct(p)}
                          className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-600 hover:text-white text-rose-600 transition-colors"
                          title="Delete Product"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-darkText/60">
                    No products found matching your filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        <div className="p-4 border-t border-cream-200 flex items-center justify-between text-xs text-darkText/70">
          <span>
            Total: <strong className="text-forest">{totalCount}</strong> items
          </span>

          {totalPages > 1 && (
            <div className="flex items-center gap-2">
              <button
                onClick={() => fetchProducts(page - 1)}
                disabled={page <= 1 || isLoading}
                className="p-1.5 rounded-lg bg-cream-100 hover:bg-cream-200 disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="font-semibold text-forest">
                {page} / {totalPages}
              </span>
              <button
                onClick={() => fetchProducts(page + 1)}
                disabled={page >= totalPages || isLoading}
                className="p-1.5 rounded-lg bg-cream-100 hover:bg-cream-200 disabled:opacity-40"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* CREATE / EDIT MODAL */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div
            className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-cream-300 p-6 sm:p-8 text-darkText animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-cream-200">
              <h3 className="text-xl font-serif font-bold text-forest">
                {editingProduct ? 'Edit Product' : 'Add New Catalogue Product'}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-cream-100 text-darkText/60 hover:text-darkText"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="mt-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Product Name */}
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-darkText/80 mb-1">
                    Product Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Organic Hass Avocados (Pack of 3)"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-cream-50 border border-cream-300 text-xs sm:text-sm focus:outline-none focus:border-forest text-darkText"
                  />
                </div>

                {/* Selling Price */}
                <div>
                  <label className="block text-xs font-semibold text-darkText/80 mb-1">
                    Selling Price in LKR <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="e.g. 1350.00"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-cream-50 border border-cream-300 text-xs sm:text-sm focus:outline-none focus:border-forest text-darkText"
                  />
                </div>

                {/* Previous Price */}
                <div>
                  <label className="block text-xs font-semibold text-darkText/80 mb-1">
                    Previous Price in LKR <span className="text-darkText/50 font-normal">(Optional for discounts)</span>
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={previousPrice}
                    onChange={(e) => setPreviousPrice(e.target.value)}
                    placeholder="e.g. 1550.00"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-cream-50 border border-cream-300 text-xs sm:text-sm focus:outline-none focus:border-forest text-darkText"
                  />
                </div>

                {/* Category Selector */}
                <div>
                  <label className="block text-xs font-semibold text-darkText/80 mb-1">
                    Category / Department <span className="text-rose-500">*</span>
                  </label>
                  <select
                    required
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-cream-50 border border-cream-300 text-xs sm:text-sm focus:outline-none focus:border-forest text-darkText cursor-pointer"
                  >
                    <option value="">Select Category</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Availability Status */}
                <div>
                  <label className="block text-xs font-semibold text-darkText/80 mb-1">
                    In-Store Availability Status
                  </label>
                  <select
                    value={availabilityStatus}
                    onChange={(e) => setAvailabilityStatus(e.target.value as any)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-cream-50 border border-cream-300 text-xs sm:text-sm focus:outline-none focus:border-forest text-darkText cursor-pointer"
                  >
                    <option value="Available">Available</option>
                    <option value="Currently Unavailable">Currently Unavailable</option>
                  </select>
                </div>

                {/* Image Upload / URL */}
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-darkText/80 mb-1">
                    Product Image (Upload file or enter URL)
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={imageUrl}
                      onChange={(e) => setImageUrl(e.target.value)}
                      placeholder="https://... or upload below"
                      className="flex-1 px-3.5 py-2 rounded-xl bg-cream-50 border border-cream-300 text-xs focus:outline-none focus:border-forest text-darkText"
                    />
                    <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-cream-200 hover:bg-cream-300 text-forest text-xs font-semibold transition-colors">
                      {isUploading ? (
                        <Loader2 className="w-4 h-4 animate-spin text-forest" />
                      ) : (
                        <Upload className="w-4 h-4" />
                      )}
                      <span>{isUploading ? 'Uploading...' : 'Upload'}</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleImageFileChange}
                        className="hidden"
                      />
                    </label>
                  </div>

                  {imageUrl && (
                    <div className="mt-2 flex items-center gap-3 p-2 bg-cream-50 rounded-xl border border-cream-200">
                      <img src={imageUrl} alt="Preview" className="w-12 h-12 rounded object-cover" />
                      <span className="text-[11px] text-darkText/70 truncate flex-1">{imageUrl}</span>
                      <button
                        type="button"
                        onClick={() => setImageUrl('')}
                        className="text-rose-600 hover:text-rose-700 text-xs font-semibold p-1"
                      >
                        Remove
                      </button>
                    </div>
                  )}
                </div>

                {/* Description */}
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-darkText/80 mb-1">
                    Product Description
                  </label>
                  <textarea
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Brief description of origin, variety, weight or nutrition notes..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-cream-50 border border-cream-300 text-xs sm:text-sm focus:outline-none focus:border-forest text-darkText"
                  />
                </div>

                {/* Toggles */}
                <div className="sm:col-span-2 flex flex-wrap items-center gap-6 pt-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isFeatured}
                      onChange={(e) => setIsFeatured(e.target.checked)}
                      className="w-4 h-4 text-forest rounded border-cream-300 focus:ring-forest cursor-pointer"
                    />
                    <span className="text-xs font-semibold text-darkText">
                      Mark as Featured Product (Shows on Homepage)
                    </span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isActive}
                      onChange={(e) => setIsActive(e.target.checked)}
                      className="w-4 h-4 text-forest rounded border-cream-300 focus:ring-forest cursor-pointer"
                    />
                    <span className="text-xs font-semibold text-darkText">
                      Active (Visible to public customers)
                    </span>
                  </label>
                </div>
              </div>

              {/* Form buttons */}
              <div className="pt-6 border-t border-cream-200 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-cream-100 hover:bg-cream-200 text-darkText text-xs font-semibold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-forest hover:bg-forest-800 text-white font-semibold text-xs shadow transition-colors disabled:opacity-50"
                >
                  {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{editingProduct ? 'Save Changes' : 'Create Product'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION DIALOG */}
      {deletingProduct && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl border border-cream-300 space-y-4">
            <div className="flex items-center gap-3 text-rose-600">
              <div className="p-2.5 rounded-full bg-rose-50">
                <Trash2 className="w-6 h-6" />
              </div>
              <h3 className="font-serif font-bold text-lg text-darkText">
                Confirm Product Deletion
              </h3>
            </div>

            <p className="text-xs sm:text-sm text-darkText/70 leading-relaxed">
              Are you sure you want to delete <strong className="text-darkText font-bold">{deletingProduct.name}</strong> from the supermarket catalogue? This action cannot be undone.
            </p>

            <div className="pt-3 flex items-center justify-end gap-2.5">
              <button
                onClick={() => setDeletingProduct(null)}
                className="px-4 py-2 rounded-xl bg-cream-100 hover:bg-cream-200 text-darkText text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                disabled={isDeleting}
                className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold shadow transition-colors disabled:opacity-50"
              >
                {isDeleting ? 'Deleting...' : 'Delete Product'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

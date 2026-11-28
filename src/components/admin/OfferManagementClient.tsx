'use client';

import React, { useState } from 'react';
import { 
  Plus, 
  Edit2, 
  Trash2, 
  X, 
  Tag, 
  CheckCircle2, 
  AlertCircle, 
  Loader2, 
  Calendar,
  Clock,
  ShoppingBag
} from 'lucide-react';
import { Offer, Product } from '@/types';
import { formatPrice, formatDate, calculateDiscount } from '@/lib/utils';

interface OfferManagementClientProps {
  initialOffers: Offer[];
  products: Product[];
}

export default function OfferManagementClient({
  initialOffers,
  products,
}: OfferManagementClientProps) {
  const [offers, setOffers] = useState<Offer[]>(initialOffers);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingOffer, setEditingOffer] = useState<Offer | null>(null);

  // Form states
  const [productId, setProductId] = useState('');
  const [originalPrice, setOriginalPrice] = useState('');
  const [discountedPrice, setDiscountedPrice] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [isActive, setIsActive] = useState(true);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [successToast, setSuccessToast] = useState('');

  // Delete modal
  const [deletingOffer, setDeletingOffer] = useState<Offer | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchOffers = async () => {
    try {
      const res = await fetch('/api/offers?all=true');
      if (res.ok) {
        const data = await res.json();
        setOffers(data.offers || []);
      }
    } catch (err) {
      console.error('Error fetching offers:', err);
    }
  };

  const handleProductSelect = (selectedId: string) => {
    setProductId(selectedId);
    const prod = products.find((p) => p.id === selectedId);
    if (prod) {
      // Auto-populate prices
      if (prod.previousPrice && Number(prod.previousPrice) > Number(prod.price)) {
        setOriginalPrice(prod.previousPrice.toString());
        setDiscountedPrice(prod.price.toString());
      } else {
        setOriginalPrice(prod.price.toString());
        // Default 10% off suggestion
        const suggested = Math.round(Number(prod.price) * 0.9);
        setDiscountedPrice(suggested.toString());
      }
    }
  };

  const openAddModal = () => {
    setEditingOffer(null);
    const firstProd = products[0];
    if (firstProd) {
      handleProductSelect(firstProd.id);
    } else {
      setProductId('');
      setOriginalPrice('');
      setDiscountedPrice('');
    }

    const today = new Date().toISOString().split('T')[0];
    const nextMonth = new Date();
    nextMonth.setDate(nextMonth.getDate() + 30);
    const nextMonthStr = nextMonth.toISOString().split('T')[0];

    setStartDate(today);
    setEndDate(nextMonthStr);
    setIsActive(true);
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (offer: Offer) => {
    setEditingOffer(offer);
    setProductId(offer.productId);
    setOriginalPrice(offer.originalPrice.toString());
    setDiscountedPrice(offer.discountedPrice.toString());
    setStartDate(new Date(offer.startDate).toISOString().split('T')[0]);
    setEndDate(new Date(offer.endDate).toISOString().split('T')[0]);
    setIsActive(offer.isActive);
    setFormError('');
    setModalOpen(true);
  };

  const currentDiscount =
    originalPrice && discountedPrice
      ? calculateDiscount(originalPrice, discountedPrice)
      : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!productId) {
      setFormError('Please select a product.');
      return;
    }

    const orig = Number(originalPrice);
    const disc = Number(discountedPrice);

    if (isNaN(orig) || orig <= 0) {
      setFormError('Original price must be positive.');
      return;
    }

    if (isNaN(disc) || disc <= 0) {
      setFormError('Discounted price must be positive.');
      return;
    }

    if (disc >= orig) {
      setFormError('Discounted promotional price must be strictly less than original price.');
      return;
    }

    if (new Date(endDate) < new Date(startDate)) {
      setFormError('End date cannot be earlier than start date.');
      return;
    }

    setIsSubmitting(true);

    try {
      const payload = {
        productId,
        originalPrice: orig,
        discountedPrice: disc,
        startDate: new Date(startDate).toISOString(),
        endDate: new Date(endDate).toISOString(),
        isActive,
      };

      const url = editingOffer ? `/api/offers/${editingOffer.id}` : '/api/offers';
      const method = editingOffer ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save offer.');

      setModalOpen(false);
      setSuccessToast(editingOffer ? 'Offer updated!' : 'Promotional offer created!');
      setTimeout(() => setSuccessToast(''), 4000);
      fetchOffers();
    } catch (err: any) {
      setFormError(err.message || 'An error occurred.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const confirmDelete = async () => {
    if (!deletingOffer) return;
    setIsDeleting(true);

    try {
      const res = await fetch(`/api/offers/${deletingOffer.id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete offer.');

      setDeletingOffer(null);
      setSuccessToast('Offer removed.');
      setTimeout(() => setSuccessToast(''), 4000);
      fetchOffers();
    } catch (err: any) {
      alert(err.message || 'Error deleting offer.');
    } finally {
      setIsDeleting(false);
    }
  };

  const now = new Date();

  return (
    <div className="space-y-6">
      {successToast && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs sm:text-sm flex items-center gap-2 shadow animate-in slide-in-from-top duration-200">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{successToast}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-cream-300 shadow-sm">
        <div>
          <h1 className="text-2xl font-serif font-bold text-forest">
            Special Offers & Promotional Deals
          </h1>
          <p className="text-xs text-darkText/70 mt-1">
            Configure promotional prices, valid start and end dates, and percentage discounts.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-forest hover:bg-forest-800 text-white font-semibold text-xs shadow-md transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4 text-gold-300" />
          <span>Create Special Offer</span>
        </button>
      </div>

      {/* Offers Table */}
      <div className="bg-white rounded-2xl border border-cream-300 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-darkText">
            <thead>
              <tr className="bg-cream-100/70 border-b border-cream-200 text-darkText/70 uppercase tracking-wider text-[11px] font-semibold">
                <th className="py-3 px-4">Product Offer</th>
                <th className="py-3 px-4">Original Price</th>
                <th className="py-3 px-4">Offer Price</th>
                <th className="py-3 px-4">Discount</th>
                <th className="py-3 px-4">Validity Period</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cream-100">
              {offers.length > 0 ? (
                offers.map((offer) => {
                  const isExpired = new Date(offer.endDate) < now;
                  const discount = calculateDiscount(offer.originalPrice, offer.discountedPrice);

                  return (
                    <tr key={offer.id} className="hover:bg-cream-50/70 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg overflow-hidden bg-cream-100 border border-cream-200 shrink-0">
                            {offer.product?.imageUrl ? (
                              <img
                                src={offer.product.imageUrl}
                                alt={offer.product.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-forest-700/40">
                                <Tag className="w-5 h-5" />
                              </div>
                            )}
                          </div>
                          <div>
                            <span className="font-bold text-darkText block">
                              {offer.product?.name || 'Product'}
                            </span>
                            <span className="text-[10px] text-darkText/60">
                              {offer.product?.category?.name || 'Department'}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 line-through text-slate-400">
                        {formatPrice(offer.originalPrice)}
                      </td>

                      <td className="py-3.5 px-4 font-bold text-forest text-sm">
                        {formatPrice(offer.discountedPrice)}
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-gold text-forest-950 shadow-sm">
                          {discount}% OFF
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-darkText/70">
                        <div className="flex items-center gap-1.5 text-[11px]">
                          <Calendar className="w-3.5 h-3.5 text-forest/70" />
                          <span>
                            {formatDate(offer.startDate)} - {formatDate(offer.endDate)}
                          </span>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        {isExpired ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-200">
                            <Clock className="w-3 h-3" />
                            Expired
                          </span>
                        ) : offer.isActive ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            Active
                          </span>
                        ) : (
                          <span className="text-[11px] font-semibold text-darkText/40 bg-cream-100 px-2 py-0.5 rounded-full">
                            Inactive
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => openEditModal(offer)}
                            className="p-1.5 rounded-lg bg-cream-100 hover:bg-forest hover:text-white text-forest transition-colors"
                            title="Edit Offer"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setDeletingOffer(offer)}
                            className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-600 hover:text-white text-rose-600 transition-colors"
                            title="Delete Offer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-darkText/60">
                    No promotional offers currently configured. Click &quot;Create Special Offer&quot; above.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* CREATE / EDIT OFFER MODAL */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div
            className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-cream-300 p-6 sm:p-7 text-darkText animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-cream-200">
              <h3 className="text-xl font-serif font-bold text-forest">
                {editingOffer ? 'Edit Special Offer' : 'Create In-Store Promotional Offer'}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-cream-100 text-darkText/60"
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

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              {/* Product selector */}
              <div>
                <label className="block text-xs font-semibold text-darkText/80 mb-1">
                  Select Product <span className="text-rose-500">*</span>
                </label>
                <select
                  required
                  disabled={Boolean(editingOffer)}
                  value={productId}
                  onChange={(e) => handleProductSelect(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-cream-50 border border-cream-300 text-xs sm:text-sm focus:outline-none focus:border-forest text-darkText cursor-pointer disabled:opacity-60"
                >
                  <option value="">Select product to discount</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} (Current: {formatPrice(p.price)})
                    </option>
                  ))}
                </select>
              </div>

              {/* Price row */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-darkText/80 mb-1">
                    Original Price (LKR) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={originalPrice}
                    onChange={(e) => setOriginalPrice(e.target.value)}
                    placeholder="e.g. 1500"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-cream-50 border border-cream-300 text-xs sm:text-sm focus:outline-none focus:border-forest text-darkText"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-darkText/80 mb-1">
                    Discounted Price (LKR) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={discountedPrice}
                    onChange={(e) => setDiscountedPrice(e.target.value)}
                    placeholder="e.g. 1250"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-cream-50 border border-cream-300 text-xs sm:text-sm focus:outline-none focus:border-forest text-darkText"
                  />
                </div>
              </div>

              {/* Calculated Discount Pill */}
              {currentDiscount > 0 && (
                <div className="p-3 bg-gold-50 rounded-xl border border-gold-300/80 flex items-center justify-between text-xs">
                  <span className="font-semibold text-forest">Calculated Customer Savings:</span>
                  <span className="font-bold text-forest-950 text-sm bg-gold px-2.5 py-0.5 rounded-full">
                    {currentDiscount}% OFF
                  </span>
                </div>
              )}

              {/* Date row */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-darkText/80 mb-1">
                    Start Date <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-cream-50 border border-cream-300 text-xs focus:outline-none focus:border-forest text-darkText"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-darkText/80 mb-1">
                    End Date <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-cream-50 border border-cream-300 text-xs focus:outline-none focus:border-forest text-darkText"
                  />
                </div>
              </div>

              <div className="pt-1">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="w-4 h-4 text-forest rounded border-cream-300 focus:ring-forest cursor-pointer"
                  />
                  <span className="text-xs font-semibold text-darkText">
                    Active (Displayed on public website)
                  </span>
                </label>
              </div>

              <div className="pt-4 border-t border-cream-200 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-cream-100 hover:bg-cream-200 text-darkText text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-forest hover:bg-forest-800 text-white font-semibold text-xs shadow disabled:opacity-50"
                >
                  {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{editingOffer ? 'Save Offer' : 'Create Offer'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deletingOffer && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl border border-cream-300 space-y-4">
            <div className="flex items-center gap-3 text-rose-600">
              <div className="p-2.5 rounded-full bg-rose-50">
                <Trash2 className="w-6 h-6" />
              </div>
              <h3 className="font-serif font-bold text-lg text-darkText">
                Delete Special Offer
              </h3>
            </div>

            <p className="text-xs sm:text-sm text-darkText/70 leading-relaxed">
              Are you sure you want to remove the promotional offer for <strong className="text-darkText font-bold">{deletingOffer.product?.name}</strong>? The product will revert to standard selling price.
            </p>

            <div className="pt-3 flex items-center justify-end gap-2.5">
              <button
                onClick={() => setDeletingOffer(null)}
                className="px-4 py-2 rounded-xl bg-cream-100 hover:bg-cream-200 text-darkText text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                disabled={isDeleting}
                className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold shadow disabled:opacity-50"
              >
                {isDeleting ? 'Deleting...' : 'Delete Offer'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

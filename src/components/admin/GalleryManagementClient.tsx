'use client';

import React, { useState } from 'react';
import { 
  Plus, 
  Edit2, 
  Trash2, 
  X, 
  Upload, 
  Image as ImageIcon, 
  CheckCircle2, 
  AlertCircle, 
  Loader2,
  Move
} from 'lucide-react';
import { GalleryImage } from '@/types';

interface GalleryManagementClientProps {
  initialImages: GalleryImage[];
}

export default function GalleryManagementClient({
  initialImages,
}: GalleryManagementClientProps) {
  const [images, setImages] = useState<GalleryImage[]>(initialImages);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingImage, setEditingImage] = useState<GalleryImage | null>(null);

  // Form states
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [displayOrder, setDisplayOrder] = useState('0');
  const [isActive, setIsActive] = useState(true);

  const [isUploading, setIsUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [successToast, setSuccessToast] = useState('');

  // Delete state
  const [deletingImage, setDeletingImage] = useState<GalleryImage | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchImages = async () => {
    try {
      const res = await fetch('/api/gallery?all=true');
      if (res.ok) {
        const data = await res.json();
        setImages(data.images || []);
      }
    } catch (err) {
      console.error('Error fetching gallery:', err);
    }
  };

  const openAddModal = () => {
    setEditingImage(null);
    setTitle('');
    setDescription('');
    setImageUrl('');
    setDisplayOrder((images.length + 1).toString());
    setIsActive(true);
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (img: GalleryImage) => {
    setEditingImage(img);
    setTitle(img.title);
    setDescription(img.description || '');
    setImageUrl(img.imageUrl);
    setDisplayOrder(img.displayOrder.toString());
    setIsActive(img.isActive);
    setFormError('');
    setModalOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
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
      if (!res.ok) throw new Error(data.error || 'Failed to upload photo.');

      setImageUrl(data.url);
    } catch (err: any) {
      setFormError(err.message || 'Photo upload failed.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!title.trim()) {
      setFormError('Title is required.');
      return;
    }

    if (!imageUrl.trim()) {
      setFormError('Please upload an image or provide an image URL.');
      return;
    }

    setIsSubmitting(true);

    try {
      const payload = {
        title: title.trim(),
        description: description.trim() || null,
        imageUrl: imageUrl.trim(),
        displayOrder: Number(displayOrder) || 0,
        isActive,
      };

      const url = editingImage ? `/api/gallery/${editingImage.id}` : '/api/gallery';
      const method = editingImage ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save photo.');

      setModalOpen(false);
      setSuccessToast(editingImage ? 'Photo updated!' : 'New photo added to gallery!');
      setTimeout(() => setSuccessToast(''), 4000);
      fetchImages();
    } catch (err: any) {
      setFormError(err.message || 'An error occurred.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const confirmDelete = async () => {
    if (!deletingImage) return;
    setIsDeleting(true);

    try {
      const res = await fetch(`/api/gallery/${deletingImage.id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete image.');

      setDeletingImage(null);
      setSuccessToast('Photo removed from gallery.');
      setTimeout(() => setSuccessToast(''), 4000);
      fetchImages();
    } catch (err: any) {
      alert(err.message || 'Error deleting photo.');
    } finally {
      setIsDeleting(false);
    }
  };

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
            Supermarket Gallery & Photos
          </h1>
          <p className="text-xs text-darkText/70 mt-1">
            Manage store photography, department displays, and customer ambiance pictures.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-forest hover:bg-forest-800 text-white font-semibold text-xs shadow-md transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4 text-gold-300" />
          <span>Add Gallery Photo</span>
        </button>
      </div>

      {/* Gallery Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {images.map((img) => (
          <div
            key={img.id}
            className="bg-white rounded-2xl border border-cream-300 shadow-sm overflow-hidden flex flex-col justify-between"
          >
            <div className="relative h-48 w-full bg-cream-100">
              <img
                src={img.imageUrl}
                alt={img.title}
                className="w-full h-full object-cover"
              />
              <span className="absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-white/90 text-forest shadow">
                Order #{img.displayOrder}
              </span>
            </div>

            <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
              <div>
                <h4 className="font-serif font-bold text-sm text-forest line-clamp-1">
                  {img.title}
                </h4>
                {img.description && (
                  <p className="text-xs text-darkText/70 line-clamp-2 mt-1">
                    {img.description}
                  </p>
                )}
              </div>

              <div className="pt-2 border-t border-cream-200 flex items-center justify-between text-xs">
                {img.isActive ? (
                  <span className="text-emerald-700 font-semibold flex items-center gap-1 text-[11px]">
                    <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                    Active
                  </span>
                ) : (
                  <span className="text-darkText/40 font-semibold text-[11px]">Hidden</span>
                )}

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => openEditModal(img)}
                    className="p-1.5 rounded-lg bg-cream-100 hover:bg-forest hover:text-white text-forest transition-colors"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setDeletingImage(img)}
                    className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-600 hover:text-white text-rose-600 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* CREATE / EDIT MODAL */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div
            className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl border border-cream-300 p-6 sm:p-7 text-darkText animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-cream-200">
              <h3 className="text-xl font-serif font-bold text-forest">
                {editingImage ? 'Edit Gallery Photo' : 'Upload Store Photo'}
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
              <div>
                <label className="block text-xs font-semibold text-darkText/80 mb-1">
                  Photo Title <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Fresh Nuwara Eliya Produce Display"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-cream-50 border border-cream-300 text-xs sm:text-sm focus:outline-none focus:border-forest text-darkText"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-darkText/80 mb-1">
                  Description / Caption
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Short description of store area or feature..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-cream-50 border border-cream-300 text-xs sm:text-sm focus:outline-none focus:border-forest text-darkText"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-darkText/80 mb-1">
                  Image URL / Upload <span className="text-rose-500">*</span>
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="https://... or upload"
                    className="flex-1 px-3 py-2 rounded-xl bg-cream-50 border border-cream-300 text-xs focus:outline-none focus:border-forest text-darkText"
                  />
                  <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-cream-200 hover:bg-cream-300 text-forest text-xs font-semibold">
                    {isUploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                    <span>Upload</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                {imageUrl && (
                  <div className="mt-2 h-28 w-full rounded-xl overflow-hidden bg-cream-50 border border-cream-200">
                    <img src={imageUrl} alt="Preview" className="w-full h-full object-cover" />
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-darkText/80 mb-1">
                  Display Order Number
                </label>
                <input
                  type="number"
                  min="0"
                  value={displayOrder}
                  onChange={(e) => setDisplayOrder(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-cream-50 border border-cream-300 text-xs sm:text-sm focus:outline-none focus:border-forest text-darkText"
                />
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
                    Active (Visible on public gallery)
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
                  <span>{editingImage ? 'Save Changes' : 'Add Photo'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deletingImage && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl border border-cream-300 space-y-4">
            <div className="flex items-center gap-3 text-rose-600">
              <div className="p-2.5 rounded-full bg-rose-50">
                <Trash2 className="w-6 h-6" />
              </div>
              <h3 className="font-serif font-bold text-lg text-darkText">
                Delete Gallery Image
              </h3>
            </div>

            <p className="text-xs sm:text-sm text-darkText/70 leading-relaxed">
              Are you sure you want to remove <strong className="text-darkText font-bold">{deletingImage.title}</strong> from the public supermarket gallery?
            </p>

            <div className="pt-3 flex items-center justify-end gap-2.5">
              <button
                onClick={() => setDeletingImage(null)}
                className="px-4 py-2 rounded-xl bg-cream-100 hover:bg-cream-200 text-darkText text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                disabled={isDeleting}
                className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold shadow disabled:opacity-50"
              >
                {isDeleting ? 'Deleting...' : 'Delete Photo'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

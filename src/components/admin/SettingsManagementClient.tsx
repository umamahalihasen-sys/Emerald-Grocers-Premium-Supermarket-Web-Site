'use client';

import React, { useState } from 'react';
import { 
  Save, 
  Store, 
  Phone, 
  MessageCircle, 
  Mail, 
  MapPin, 
  Clock, 
  Globe, 
  Upload, 
  CheckCircle2, 
  AlertCircle, 
  Loader2,
  FileText
} from 'lucide-react';
import { SiteSettings } from '@/types';

interface SettingsManagementClientProps {
  initialSettings: SiteSettings;
}

export default function SettingsManagementClient({
  initialSettings,
}: SettingsManagementClientProps) {
  const [formData, setFormData] = useState({
    supermarketName: initialSettings.supermarketName || 'Emerald Grocers',
    tagline: initialSettings.tagline || 'Premium Quality Everyday',
    phone: initialSettings.phone || '+94 11 234 5678',
    whatsapp: initialSettings.whatsapp || '+94 77 123 4567',
    email: initialSettings.email || 'info@emeraldgrocers.lk',
    address: initialSettings.address || '142 Galle Road, Colombo 03, Sri Lanka',
    openingHours: initialSettings.openingHours || 'Mon - Sun: 7:30 AM - 10:00 PM',
    mapUrl: initialSettings.mapUrl || 'https://maps.google.com/?q=6.9034,79.8530',
    facebookUrl: initialSettings.facebookUrl || 'https://facebook.com',
    instagramUrl: initialSettings.instagramUrl || 'https://instagram.com',
    heroTitle: initialSettings.heroTitle || 'Fresh, Premium & Handpicked for Your Family',
    heroDescription:
      initialSettings.heroDescription ||
      'Discover the finest farm-fresh produce, daily bakery, pantry staples, and gourmet selections at Colombo\'s premier neighbourhood supermarket.',
    heroImageUrl:
      initialSettings.heroImageUrl ||
      'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=1600',
    aboutContent: initialSettings.aboutContent || '',
    noticeText:
      initialSettings.noticeText ||
      'Product prices and availability may change. Please visit our supermarket to purchase products. Online ordering is not available.',
  });

  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [successToast, setSuccessToast] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const handleHeroImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setErrorMessage('');

    try {
      const form = new FormData();
      form.append('file', file);

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: form,
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to upload hero image.');

      setFormData((prev) => ({ ...prev, heroImageUrl: data.url }));
      setSuccessToast('Hero image uploaded!');
      setTimeout(() => setSuccessToast(''), 3000);
    } catch (err: any) {
      setErrorMessage(err.message || 'Image upload failed.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setErrorMessage('');
    setSuccessToast('');

    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save settings.');

      setSuccessToast('Website settings updated successfully! Public pages reflect your changes.');
      setTimeout(() => setSuccessToast(''), 5000);
    } catch (err: any) {
      setErrorMessage(err.message || 'Error updating settings.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {successToast && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs sm:text-sm flex items-center gap-2 shadow animate-in slide-in-from-top duration-200">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{successToast}</span>
        </div>
      )}

      {errorMessage && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-300 text-rose-800 text-xs sm:text-sm flex items-center gap-2 shadow animate-in slide-in-from-top duration-200">
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-cream-300 shadow-sm">
        <div>
          <h1 className="text-2xl font-serif font-bold text-forest">
            Supermarket Website Settings
          </h1>
          <p className="text-xs text-darkText/70 mt-1">
            Update store contact numbers, opening hours, homepage banners, and policies.
          </p>
        </div>

        <button
          onClick={handleSave}
          disabled={isSaving}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-forest hover:bg-forest-800 text-white font-semibold text-xs shadow-md transition-all disabled:opacity-50 self-start sm:self-auto"
        >
          {isSaving ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin text-gold-300" />
              <span>Saving Changes...</span>
            </>
          ) : (
            <>
              <Save className="w-4 h-4 text-gold-300" />
              <span>Save Website Settings</span>
            </>
          )}
        </button>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* SECTION 1: BRAND IDENTITY & STORE CONTACT */}
        <div className="bg-white p-6 rounded-2xl border border-cream-300 shadow-sm space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-cream-200">
            <Store className="w-5 h-5 text-forest" />
            <h2 className="font-serif font-bold text-base text-forest">
              Brand Identity & Store Contact
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-darkText/80 mb-1">
                Supermarket Brand Name
              </label>
              <input
                type="text"
                required
                value={formData.supermarketName}
                onChange={(e) =>
                  setFormData({ ...formData, supermarketName: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-cream-50 border border-cream-300 text-xs sm:text-sm focus:outline-none focus:border-forest text-darkText"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-darkText/80 mb-1">
                Brand Tagline
              </label>
              <input
                type="text"
                value={formData.tagline}
                onChange={(e) =>
                  setFormData({ ...formData, tagline: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-cream-50 border border-cream-300 text-xs sm:text-sm focus:outline-none focus:border-forest text-darkText"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-darkText/80 mb-1">
                Direct Phone Number
              </label>
              <input
                type="text"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-cream-50 border border-cream-300 text-xs sm:text-sm focus:outline-none focus:border-forest text-darkText"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-darkText/80 mb-1">
                WhatsApp Customer Help Desk
              </label>
              <input
                type="text"
                value={formData.whatsapp}
                onChange={(e) =>
                  setFormData({ ...formData, whatsapp: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-cream-50 border border-cream-300 text-xs sm:text-sm focus:outline-none focus:border-forest text-darkText"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-darkText/80 mb-1">
                Public Store Email
              </label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-cream-50 border border-cream-300 text-xs sm:text-sm focus:outline-none focus:border-forest text-darkText"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-darkText/80 mb-1">
                Store Opening Hours
              </label>
              <input
                type="text"
                value={formData.openingHours}
                onChange={(e) =>
                  setFormData({ ...formData, openingHours: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-cream-50 border border-cream-300 text-xs sm:text-sm focus:outline-none focus:border-forest text-darkText"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-darkText/80 mb-1">
                Physical Store Address
              </label>
              <input
                type="text"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-cream-50 border border-cream-300 text-xs sm:text-sm focus:outline-none focus:border-forest text-darkText"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-darkText/80 mb-1">
                Google Maps Location URL
              </label>
              <input
                type="text"
                value={formData.mapUrl}
                onChange={(e) => setFormData({ ...formData, mapUrl: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-cream-50 border border-cream-300 text-xs sm:text-sm focus:outline-none focus:border-forest text-darkText"
              />
            </div>
          </div>
        </div>

        {/* SECTION 2: HOMEPAGE HERO PROMOTION */}
        <div className="bg-white p-6 rounded-2xl border border-cream-300 shadow-sm space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-cream-200">
            <Globe className="w-5 h-5 text-forest" />
            <h2 className="font-serif font-bold text-base text-forest">
              Homepage Hero Banner
            </h2>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-darkText/80 mb-1">
                Hero Heading Title
              </label>
              <input
                type="text"
                value={formData.heroTitle}
                onChange={(e) =>
                  setFormData({ ...formData, heroTitle: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-cream-50 border border-cream-300 text-xs sm:text-sm focus:outline-none focus:border-forest text-darkText font-serif"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-darkText/80 mb-1">
                Hero Intro Description
              </label>
              <textarea
                rows={2}
                value={formData.heroDescription}
                onChange={(e) =>
                  setFormData({ ...formData, heroDescription: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-cream-50 border border-cream-300 text-xs sm:text-sm focus:outline-none focus:border-forest text-darkText"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-darkText/80 mb-1">
                Hero Banner Background Image URL / Upload
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={formData.heroImageUrl}
                  onChange={(e) =>
                    setFormData({ ...formData, heroImageUrl: e.target.value })
                  }
                  className="flex-1 px-3.5 py-2 rounded-xl bg-cream-50 border border-cream-300 text-xs focus:outline-none focus:border-forest text-darkText"
                />
                <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-cream-200 hover:bg-cream-300 text-forest text-xs font-semibold">
                  {isUploading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Upload className="w-3.5 h-3.5" />
                  )}
                  <span>Upload</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleHeroImageUpload}
                    className="hidden"
                  />
                </label>
              </div>

              {formData.heroImageUrl && (
                <div className="mt-2 h-36 w-full rounded-xl overflow-hidden bg-cream-50 border border-cream-200">
                  <img
                    src={formData.heroImageUrl}
                    alt="Hero Preview"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* SECTION 3: ABOUT US & IN-STORE POLICY */}
        <div className="bg-white p-6 rounded-2xl border border-cream-300 shadow-sm space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-cream-200">
            <FileText className="w-5 h-5 text-forest" />
            <h2 className="font-serif font-bold text-base text-forest">
              About Us Content & In-Store Purchase Notice
            </h2>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-darkText/80 mb-1">
                About Us Story & Mission
              </label>
              <textarea
                rows={5}
                value={formData.aboutContent}
                onChange={(e) =>
                  setFormData({ ...formData, aboutContent: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-cream-50 border border-cream-300 text-xs sm:text-sm focus:outline-none focus:border-forest text-darkText leading-relaxed"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-darkText/80 mb-1">
                Customer Purchase Notice (Displayed across catalogue & footer)
              </label>
              <textarea
                rows={2}
                value={formData.noticeText}
                onChange={(e) =>
                  setFormData({ ...formData, noticeText: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-cream-50 border border-cream-300 text-xs sm:text-sm focus:outline-none focus:border-forest text-darkText"
              />
            </div>
          </div>
        </div>

        {/* SECTION 4: SOCIAL MEDIA LINKS */}
        <div className="bg-white p-6 rounded-2xl border border-cream-300 shadow-sm space-y-4">
          <h2 className="font-serif font-bold text-base text-forest pb-3 border-b border-cream-200">
            Social Media Links
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-darkText/80 mb-1">
                Facebook Page URL
              </label>
              <input
                type="text"
                value={formData.facebookUrl}
                onChange={(e) =>
                  setFormData({ ...formData, facebookUrl: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-cream-50 border border-cream-300 text-xs sm:text-sm focus:outline-none focus:border-forest text-darkText"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-darkText/80 mb-1">
                Instagram Profile URL
              </label>
              <input
                type="text"
                value={formData.instagramUrl}
                onChange={(e) =>
                  setFormData({ ...formData, instagramUrl: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-cream-50 border border-cream-300 text-xs sm:text-sm focus:outline-none focus:border-forest text-darkText"
              />
            </div>
          </div>
        </div>

        {/* Save button footer */}
        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex items-center gap-2 px-8 py-3 rounded-xl bg-forest hover:bg-forest-800 text-white font-semibold text-xs sm:text-sm shadow-md transition-all disabled:opacity-50"
          >
            {isSaving ? <Loader2 className="w-4 h-4 animate-spin text-gold-300" /> : <Save className="w-4 h-4 text-gold-300" />}
            <span>Save All Website Settings</span>
          </button>
        </div>
      </form>
    </div>
  );
}

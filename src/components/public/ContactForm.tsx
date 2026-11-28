'use client';

import React, { useState } from 'react';
import { Send, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';

export default function ContactForm() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });

  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    // Client-side validations
    if (!formData.name.trim()) {
      setErrorMessage('Please enter your name.');
      return;
    }

    if (!formData.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      setErrorMessage('Please provide a valid email address.');
      return;
    }

    if (!formData.subject.trim()) {
      setErrorMessage('Please provide a subject.');
      return;
    }

    if (!formData.message.trim() || formData.message.trim().length < 5) {
      setErrorMessage('Please provide a message with at least 5 characters.');
      return;
    }

    setStatus('loading');

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to submit your message.');
      }

      setStatus('success');
      setSuccessMessage(data.message || 'Thank you! Your message has been received.');
      setFormData({
        name: '',
        email: '',
        phone: '',
        subject: '',
        message: '',
      });
    } catch (err: any) {
      setStatus('error');
      setErrorMessage(err.message || 'An error occurred. Please try again.');
    }
  };

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-8 lg:p-10 border border-cream-300 shadow-sm text-darkText">
      <div className="mb-6">
        <h3 className="text-xl sm:text-2xl font-serif font-bold text-forest">
          Send Us a Message
        </h3>
        <p className="text-xs sm:text-sm text-darkText/70 mt-1">
          Have questions about product availability or store facilities? Fill out this form and our manager will review your note.
        </p>
      </div>

      {status === 'success' && (
        <div className="mb-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs sm:text-sm flex items-start gap-3">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          <div>
            <strong className="block font-semibold">Message Delivered Successfully!</strong>
            <span>{successMessage}</span>
          </div>
        </div>
      )}

      {status === 'error' && (
        <div className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs sm:text-sm flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <div>
            <strong className="block font-semibold">Message Submission Failed</strong>
            <span>{errorMessage}</span>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-darkText/80 mb-1">
              Your Full Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. Priyantha Jayawardena"
              className="w-full px-4 py-2.5 rounded-xl bg-cream-50 border border-cream-300 text-xs sm:text-sm focus:outline-none focus:border-forest transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-darkText/80 mb-1">
              Email Address <span className="text-rose-500">*</span>
            </label>
            <input
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="e.g. priyantha@example.lk"
              className="w-full px-4 py-2.5 rounded-xl bg-cream-50 border border-cream-300 text-xs sm:text-sm focus:outline-none focus:border-forest transition-colors"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-darkText/80 mb-1">
              Phone Number <span className="text-darkText/50 font-normal">(Optional)</span>
            </label>
            <input
              type="tel"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              placeholder="e.g. +94 77 123 4567"
              className="w-full px-4 py-2.5 rounded-xl bg-cream-50 border border-cream-300 text-xs sm:text-sm focus:outline-none focus:border-forest transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-darkText/80 mb-1">
              Subject <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={formData.subject}
              onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
              placeholder="e.g. Organic Produce Stock Inquiry"
              className="w-full px-4 py-2.5 rounded-xl bg-cream-50 border border-cream-300 text-xs sm:text-sm focus:outline-none focus:border-forest transition-colors"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-darkText/80 mb-1">
            Your Message <span className="text-rose-500">*</span>
          </label>
          <textarea
            required
            rows={4}
            value={formData.message}
            onChange={(e) => setFormData({ ...formData, message: e.target.value })}
            placeholder="Write your inquiry or feedback here..."
            className="w-full px-4 py-2.5 rounded-xl bg-cream-50 border border-cream-300 text-xs sm:text-sm focus:outline-none focus:border-forest transition-colors"
          />
        </div>

        <button
          type="submit"
          disabled={status === 'loading'}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3 rounded-xl bg-forest hover:bg-forest-800 text-white font-semibold text-xs sm:text-sm shadow-md transition-all disabled:opacity-50"
        >
          {status === 'loading' ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin text-gold-300" />
              <span>Sending Message...</span>
            </>
          ) : (
            <>
              <Send className="w-4 h-4 text-gold-300" />
              <span>Send Message</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
}

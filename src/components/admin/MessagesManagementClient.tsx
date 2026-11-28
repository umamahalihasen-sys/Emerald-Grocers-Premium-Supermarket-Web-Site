'use client';

import React, { useState } from 'react';
import { 
  MessageSquare, 
  Mail, 
  Phone, 
  Trash2, 
  CheckCircle2, 
  Clock, 
  X, 
  Eye, 
  MailOpen,
  Filter
} from 'lucide-react';
import { ContactMessage } from '@/types';
import { formatDate } from '@/lib/utils';

interface MessagesManagementClientProps {
  initialMessages: ContactMessage[];
}

export default function MessagesManagementClient({
  initialMessages,
}: MessagesManagementClientProps) {
  const [messages, setMessages] = useState<ContactMessage[]>(initialMessages);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const [activeMessage, setActiveMessage] = useState<ContactMessage | null>(null);
  const [deletingMessage, setDeletingMessage] = useState<ContactMessage | null>(null);

  const fetchMessages = async () => {
    try {
      const res = await fetch(`/api/messages?filter=${filter}`);
      if (res.ok) {
        const data = await res.json();
        setMessages(data.messages || []);
      }
    } catch (err) {
      console.error('Error fetching messages:', err);
    }
  };

  const handleToggleRead = async (msg: ContactMessage, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    try {
      const res = await fetch(`/api/messages/${msg.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isRead: !msg.isRead }),
      });
      if (res.ok) {
        setMessages((prev) =>
          prev.map((m) => (m.id === msg.id ? { ...m, isRead: !m.isRead } : m))
        );
        if (activeMessage?.id === msg.id) {
          setActiveMessage({ ...activeMessage, isRead: !msg.isRead });
        }
      }
    } catch (err) {
      console.error('Error updating read status:', err);
    }
  };

  const openMessage = async (msg: ContactMessage) => {
    setActiveMessage(msg);
    if (!msg.isRead) {
      // Mark as read automatically when opened
      await handleToggleRead(msg);
    }
  };

  const confirmDelete = async () => {
    if (!deletingMessage) return;
    try {
      const res = await fetch(`/api/messages/${deletingMessage.id}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setMessages((prev) => prev.filter((m) => m.id !== deletingMessage.id));
        if (activeMessage?.id === deletingMessage.id) {
          setActiveMessage(null);
        }
        setDeletingMessage(null);
      }
    } catch (err) {
      console.error('Error deleting message:', err);
    }
  };

  const filteredMessages =
    filter === 'unread' ? messages.filter((m) => !m.isRead) : messages;

  const unreadCount = messages.filter((m) => !m.isRead).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-cream-300 shadow-sm">
        <div>
          <h1 className="text-2xl font-serif font-bold text-forest">
            Customer Inquiries & Feedback
          </h1>
          <p className="text-xs text-darkText/70 mt-1">
            Review inquiries submitted through the public website contact form.
          </p>
        </div>

        {/* Filter buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setFilter('all')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              filter === 'all'
                ? 'bg-forest text-white shadow'
                : 'bg-cream-100 text-darkText hover:bg-cream-200'
            }`}
          >
            All Messages ({messages.length})
          </button>
          <button
            onClick={() => setFilter('unread')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              filter === 'unread'
                ? 'bg-forest text-white shadow'
                : 'bg-cream-100 text-darkText hover:bg-cream-200'
            }`}
          >
            Unread Only ({unreadCount})
          </button>
        </div>
      </div>

      {/* Messages List */}
      <div className="bg-white rounded-2xl border border-cream-300 shadow-sm overflow-hidden">
        {filteredMessages.length > 0 ? (
          <div className="divide-y divide-cream-100">
            {filteredMessages.map((msg) => (
              <div
                key={msg.id}
                onClick={() => openMessage(msg)}
                className={`p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer transition-colors ${
                  msg.isRead ? 'bg-white hover:bg-cream-50/60' : 'bg-emerald-50/40 hover:bg-emerald-50/80 font-medium'
                }`}
              >
                <div className="flex items-start gap-3.5 overflow-hidden">
                  <div
                    className={`p-2.5 rounded-xl mt-0.5 shrink-0 ${
                      msg.isRead ? 'bg-cream-100 text-darkText/50' : 'bg-forest text-gold-300 shadow'
                    }`}
                  >
                    <Mail className="w-4 h-4" />
                  </div>

                  <div className="space-y-0.5 overflow-hidden">
                    <div className="flex items-center gap-2">
                      <span className={`text-sm ${msg.isRead ? 'text-darkText font-semibold' : 'text-forest font-bold'}`}>
                        {msg.name}
                      </span>
                      {!msg.isRead && (
                        <span className="w-2 h-2 rounded-full bg-gold-500 shrink-0" />
                      )}
                    </div>
                    <h4 className="text-xs font-bold text-darkText truncate">
                      {msg.subject}
                    </h4>
                    <p className="text-xs text-darkText/70 line-clamp-1">
                      {msg.message}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">
                  <span className="text-[11px] text-darkText/50 font-normal">
                    {formatDate(msg.createdAt)}
                  </span>

                  <button
                    onClick={(e) => handleToggleRead(msg, e)}
                    className="p-1.5 rounded-lg text-darkText/50 hover:text-forest hover:bg-cream-100 transition-colors"
                    title={msg.isRead ? 'Mark as Unread' : 'Mark as Read'}
                  >
                    <MailOpen className="w-4 h-4" />
                  </button>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setDeletingMessage(msg);
                    }}
                    className="p-1.5 rounded-lg text-rose-500 hover:text-rose-700 hover:bg-rose-50 transition-colors"
                    title="Delete Message"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16 px-4 text-darkText/60">
            <MessageSquare className="w-12 h-12 mx-auto text-forest/30 mb-2" />
            <p className="text-sm font-semibold">No messages found.</p>
            <p className="text-xs text-darkText/50 mt-1">Customer contact form submissions appear here.</p>
          </div>
        )}
      </div>

      {/* MESSAGE READER MODAL */}
      {activeMessage && (
        <div
          className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={() => setActiveMessage(null)}
        >
          <div
            className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-cream-300 p-6 sm:p-8 text-darkText"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-cream-200">
              <div>
                <span className="text-[11px] uppercase tracking-wider text-forest-700 font-bold bg-cream-200 px-2.5 py-0.5 rounded-md">
                  Inquiry Details
                </span>
                <h3 className="text-lg sm:text-xl font-serif font-bold text-forest mt-2">
                  {activeMessage.subject}
                </h3>
                <span className="text-xs text-darkText/60 block mt-0.5">
                  Received on {formatDate(activeMessage.createdAt)}
                </span>
              </div>
              <button
                onClick={() => setActiveMessage(null)}
                className="p-1.5 rounded-lg hover:bg-cream-100 text-darkText/60"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="py-4 space-y-3 text-xs sm:text-sm border-b border-cream-200">
              <div className="flex items-center gap-2">
                <strong className="w-20 text-darkText/60">Sender:</strong>
                <span className="font-semibold text-darkText">{activeMessage.name}</span>
              </div>
              <div className="flex items-center gap-2">
                <strong className="w-20 text-darkText/60">Email:</strong>
                <a
                  href={`mailto:${activeMessage.email}`}
                  className="text-forest font-medium hover:underline flex items-center gap-1"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>{activeMessage.email}</span>
                </a>
              </div>
              {activeMessage.phone && (
                <div className="flex items-center gap-2">
                  <strong className="w-20 text-darkText/60">Phone:</strong>
                  <a
                    href={`tel:${activeMessage.phone}`}
                    className="text-forest font-medium hover:underline flex items-center gap-1"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>{activeMessage.phone}</span>
                  </a>
                </div>
              )}
            </div>

            {/* Message Body */}
            <div className="py-5">
              <h4 className="text-xs font-bold uppercase tracking-wider text-darkText/60 mb-2">
                Customer Message:
              </h4>
              <div className="p-4 rounded-2xl bg-cream-50 border border-cream-200 text-xs sm:text-sm text-darkText/90 leading-relaxed whitespace-pre-wrap">
                {activeMessage.message}
              </div>
            </div>

            {/* Action buttons */}
            <div className="pt-2 flex items-center justify-between">
              <button
                onClick={() => handleToggleRead(activeMessage)}
                className="text-xs text-forest hover:underline font-semibold"
              >
                {activeMessage.isRead ? 'Mark as Unread' : 'Mark as Read'}
              </button>

              <div className="flex items-center gap-2">
                <a
                  href={`mailto:${activeMessage.email}?subject=Re: ${encodeURIComponent(activeMessage.subject)}`}
                  className="px-4 py-2 rounded-xl bg-forest hover:bg-forest-800 text-white text-xs font-semibold shadow transition-colors"
                >
                  Reply via Email
                </a>
                <button
                  onClick={() => setActiveMessage(null)}
                  className="px-4 py-2 rounded-xl bg-cream-100 hover:bg-cream-200 text-darkText text-xs font-semibold transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deletingMessage && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl border border-cream-300 space-y-4">
            <div className="flex items-center gap-3 text-rose-600">
              <div className="p-2.5 rounded-full bg-rose-50">
                <Trash2 className="w-6 h-6" />
              </div>
              <h3 className="font-serif font-bold text-lg text-darkText">
                Delete Message
              </h3>
            </div>

            <p className="text-xs sm:text-sm text-darkText/70 leading-relaxed">
              Are you sure you want to delete this message from <strong className="text-darkText font-bold">{deletingMessage.name}</strong>?
            </p>

            <div className="pt-3 flex items-center justify-end gap-2.5">
              <button
                onClick={() => setDeletingMessage(null)}
                className="px-4 py-2 rounded-xl bg-cream-100 hover:bg-cream-200 text-darkText text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold shadow transition-colors"
              >
                Delete Message
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

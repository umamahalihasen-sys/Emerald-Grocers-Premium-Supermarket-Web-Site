'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { 
  Store, 
  LayoutDashboard, 
  ShoppingBag, 
  Layers, 
  Tag, 
  Image as ImageIcon, 
  Settings, 
  MessageSquare, 
  LogOut, 
  Menu, 
  X, 
  ExternalLink,
  ChevronRight,
  ShieldCheck,
  User
} from 'lucide-react';
import { AdminUser } from '@/types';

interface AdminLayoutClientProps {
  admin: AdminUser;
  children: React.ReactNode;
}

export default function AdminLayoutClient({ admin, children }: AdminLayoutClientProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const menuItems = [
    { name: 'Dashboard Overview', href: '/admin/dashboard', icon: LayoutDashboard },
    { name: 'Products Management', href: '/admin/products', icon: ShoppingBag },
    { name: 'Categories', href: '/admin/categories', icon: Layers },
    { name: 'Special Offers', href: '/admin/offers', icon: Tag },
    { name: 'Gallery Management', href: '/admin/gallery', icon: ImageIcon },
    { name: 'Website Settings', href: '/admin/settings', icon: Settings },
    { name: 'Customer Messages', href: '/admin/messages', icon: MessageSquare },
  ];

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push('/admin/login');
      router.refresh();
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      setIsLoggingOut(false);
    }
  };

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <div className="min-h-screen bg-cream-50 flex flex-col lg:flex-row text-darkText">
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
        />
      )}
      {/* Mobile Top Bar */}
      <div className="lg:hidden bg-forest text-white px-4 py-3.5 flex items-center justify-between shadow-md sticky top-0 z-40">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gold text-forest-950 flex items-center justify-center font-bold">
            <Store className="w-5 h-5" />
          </div>
          <span className="font-serif font-bold text-base text-white">Emerald Admin</span>
        </div>

        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-2 rounded-lg bg-forest-800 text-cream-200 hover:text-white"
          aria-label="Toggle menu"
        >
          {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Sidebar Navigation */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 bg-forest text-white flex flex-col justify-between transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:h-screen lg:sticky lg:top-0 ${
          sidebarOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
        }`}
      >
        <div className="flex-1 flex flex-col overflow-y-auto">
          {/* Brand header */}
          <div className="p-6 border-b border-forest-800/80 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center text-forest-950 shadow-md">
                <Store className="w-6 h-6 stroke-[2.2]" />
              </div>
              <div>
                <span className="font-serif font-bold text-lg text-white block">Emerald Grocers</span>
                <span className="text-[11px] uppercase tracking-wider text-gold-300 font-medium block">
                  Admin Dashboard
                </span>
              </div>
            </div>

            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-1.5 text-cream-300 hover:text-white rounded-lg hover:bg-forest-800"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="p-4 space-y-1.5 flex-1">
            {menuItems.map((item) => {
              const active = isActive(item.href);
              const Icon = item.icon;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 px-3.5 py-3 rounded-xl text-xs sm:text-sm font-medium transition-all ${
                    active
                      ? 'bg-gold text-forest-950 font-bold shadow-md'
                      : 'text-cream-200 hover:bg-forest-800/60 hover:text-white'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${active ? 'text-forest-950' : 'text-gold-400'}`} />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* User profile & Logout */}
        <div className="p-4 border-t border-forest-800/80 bg-forest-950/60 space-y-3">
          <div className="flex items-center gap-3 px-2">
            <div className="w-9 h-9 rounded-full bg-forest-800 border border-gold/40 flex items-center justify-center text-gold-300">
              <User className="w-4 h-4" />
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-semibold text-white truncate">{admin.name}</p>
              <p className="text-[11px] text-cream-300/80 truncate">{admin.email}</p>
            </div>
          </div>

          <div className="pt-2 flex items-center gap-2">
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-forest-800 hover:bg-forest-700 text-gold-300 text-xs font-medium transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Public Store</span>
            </a>

            <button
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-rose-950/60 hover:bg-rose-900 text-rose-300 hover:text-white text-xs font-medium transition-colors border border-rose-800/40"
              title="Logout"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Exit</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar on Desktop */}
        <header className="hidden lg:flex items-center justify-between h-16 px-8 bg-white border-b border-cream-300 sticky top-0 z-30 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-medium text-darkText/60">
            <span>Admin</span>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-forest font-semibold capitalize">
              {pathname.replace('/admin/', '').replace('-', ' ') || 'Dashboard'}
            </span>
          </div>

          <div className="flex items-center gap-4">
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-cream-100 hover:bg-cream-200 text-forest text-xs font-semibold transition-colors border border-cream-300"
            >
              <span>View Public Website</span>
              <ExternalLink className="w-3.5 h-3.5 text-gold-600" />
            </Link>

            <div className="h-4 w-px bg-cream-300" />

            <div className="flex items-center gap-2 text-xs">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="font-medium text-darkText/80">{admin.name}</span>
            </div>

            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-rose-600 hover:bg-rose-50 text-xs font-semibold transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Log out</span>
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}

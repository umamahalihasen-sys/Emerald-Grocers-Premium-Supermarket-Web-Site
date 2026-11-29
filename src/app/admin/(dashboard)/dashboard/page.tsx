import Link from 'next/link';

import {
  ShoppingBag,
  Layers,
  Tag,
  Sparkles,
  AlertCircle,
  MessageSquare,
  Plus,
  Settings,
  ExternalLink,
  Clock,
  CheckCircle2,
  ArrowRight,
  TrendingUp,
  Activity,
} from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { formatPrice, formatDate } from '@/lib/utils';
import { safeQuery } from '@/lib/db-safe';
import {
  mockCategoriesWithCounts,
  mockOffers,
  mockProducts,
  mockMessages,
} from '@/lib/mock-data';

export default async function AdminDashboardOverviewPage() {
  const now = new Date();

  const [
    totalProducts,
    totalCategories,
    activeOffers,
    featuredProducts,
    unavailableProducts,
    unreadMessages,
    recentProducts,
    recentActivities,
  ] = await Promise.all([
    safeQuery(
      'admin:product-count',
      prisma.product.count(),
      mockProducts.length
    ),
    safeQuery(
      'admin:category-count',
      prisma.category.count(),
      mockCategoriesWithCounts.length
    ),
    safeQuery(
      'admin:active-offer-count',
      prisma.offer.count({
        where: {
          isActive: true,
          startDate: { lte: now },
          endDate: { gte: now },
        },
      }),
      mockOffers.length
    ),
    safeQuery(
      'admin:featured-count',
      prisma.product.count({ where: { isFeatured: true } }),
      mockProducts.filter((product) => product.isFeatured).length
    ),
    safeQuery(
      'admin:unavailable-count',
      prisma.product.count({ where: { availabilityStatus: 'Currently Unavailable' } }),
      mockProducts.filter((product) => product.availabilityStatus !== 'Available').length
    ),
    safeQuery(
      'admin:unread-count',
      prisma.contactMessage.count({ where: { isRead: false } }),
      mockMessages.filter((message) => !message.isRead).length
    ),
    safeQuery(
      'admin:recent-products',
      prisma.product.findMany({
        take: 6,
        orderBy: { createdAt: 'desc' },
        include: { category: true },
      }),
      mockProducts.slice(0, 6),
      { useFallbackWhenEmpty: true }
    ),
    safeQuery(
      'admin:recent-activities',
      prisma.adminActivity.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
      }),
      []
    ),
  ]);

  const statCards = [
    {
      title: 'Total Products',
      value: totalProducts,
      sub: 'Items in catalogue',
      icon: ShoppingBag,
      href: '/admin/products',
      bg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    },
    {
      title: 'Categories',
      value: totalCategories,
      sub: 'Store departments',
      icon: Layers,
      href: '/admin/categories',
      bg: 'bg-blue-50 text-blue-700 border-blue-200',
    },
    {
      title: 'Active Offers',
      value: activeOffers,
      sub: 'Promotional deals',
      icon: Tag,
      href: '/admin/offers',
      bg: 'bg-amber-50 text-amber-700 border-amber-200',
    },
    {
      title: 'Featured Items',
      value: featuredProducts,
      sub: 'Homepage highlights',
      icon: Sparkles,
      href: '/admin/products?featured=true',
      bg: 'bg-purple-50 text-purple-700 border-purple-200',
    },
    {
      title: 'Unavailable Items',
      value: unavailableProducts,
      sub: 'Out of stock label',
      icon: AlertCircle,
      href: '/admin/products?available=false',
      bg: 'bg-rose-50 text-rose-700 border-rose-200',
    },
    {
      title: 'Unread Messages',
      value: unreadMessages,
      sub: 'Customer inquiries',
      icon: MessageSquare,
      href: '/admin/messages',
      bg: 'bg-teal-50 text-teal-700 border-teal-200',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-cream-300 shadow-sm">
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-forest">
            Dashboard Overview
          </h1>
          <p className="text-xs sm:text-sm text-darkText/70 mt-1">
            Real-time supermarket metrics, inventory catalogue status & customer interactions.
          </p>
        </div>

        {/* Quick Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/admin/products?action=new"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-forest hover:bg-forest-800 text-white font-semibold text-xs shadow-sm transition-colors"
          >
            <Plus className="w-4 h-4 text-gold-300" />
            <span>Add New Product</span>
          </Link>
          <Link
            href="/admin/offers?action=new"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-gold hover:bg-gold-600 text-forest-950 font-bold text-xs shadow-sm transition-colors"
          >
            <Tag className="w-4 h-4" />
            <span>Create Offer</span>
          </Link>
        </div>
      </div>

      {/* Live Statistics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.title}
              href={card.href}
              className={`p-4 rounded-2xl border shadow-sm hover:shadow-md transition-all flex flex-col justify-between ${card.bg}`}
            >
              <div className="flex items-center justify-between mb-2">
                <Icon className="w-5 h-5 opacity-80" />
                <ArrowRight className="w-3.5 h-3.5 opacity-40 hover:opacity-100" />
              </div>
              <div>
                <span className="text-2xl sm:text-3xl font-bold font-serif block">
                  {card.value}
                </span>
                <span className="text-xs font-semibold block mt-0.5">{card.title}</span>
                <span className="text-[10px] opacity-75 block">{card.sub}</span>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Main Grid: Recently Added Products & Activity Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Recently Added Products (8 cols) */}
        <div className="lg:col-span-8 bg-white rounded-2xl p-6 border border-cream-300 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-cream-200">
            <div>
              <h2 className="text-base sm:text-lg font-serif font-bold text-forest">
                Recently Added Products
              </h2>
              <p className="text-xs text-darkText/65">Latest items added to the catalogue</p>
            </div>
            <Link
              href="/admin/products"
              className="text-xs font-bold text-forest hover:text-gold-600 flex items-center gap-1"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-cream-200 text-darkText/60 uppercase tracking-wider text-[11px]">
                  <th className="py-2.5 px-3">Product</th>
                  <th className="py-2.5 px-3">Category</th>
                  <th className="py-2.5 px-3">Price</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cream-100">
                {recentProducts.map((p: any) => (
                  <tr key={p.id} className="hover:bg-cream-50/60 transition-colors">
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg overflow-hidden bg-cream-100 border border-cream-200 shrink-0">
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
                        <div className="font-semibold text-darkText truncate max-w-[200px]" title={p.name}>
                          {p.name}
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-3 text-darkText/70">
                      {p.category?.name || 'Uncategorized'}
                    </td>
                    <td className="py-3 px-3 font-serif text-forest">
                      {formatPrice(p.price)}
                    </td>
                    <td className="py-3 px-3">
                      {p.availabilityStatus === 'Available' ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <CheckCircle2 className="w-2.5 h-2.5" />
                          Available
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                          <AlertCircle className="w-2.5 h-2.5" />
                          Unavailable
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-3 text-right">
                      <Link
                        href={`/admin/products?edit=${p.id}`}
                        className="px-2.5 py-1 rounded bg-cream-200 hover:bg-forest hover:text-white text-forest text-[11px] font-semibold transition-colors"
                      >
                        Edit
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Quick Operations & Activity (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          {/* Quick Operations Card */}
          <div className="bg-white rounded-2xl p-6 border border-cream-300 shadow-sm space-y-3">
            <h3 className="text-base font-serif font-bold text-forest">
              Quick Management
            </h3>
            <div className="space-y-2">
              <Link
                href="/admin/products"
                className="flex items-center justify-between p-3 rounded-xl bg-cream-50 hover:bg-cream-100 transition-colors border border-cream-200 text-xs font-semibold text-forest"
              >
                <div className="flex items-center gap-2.5">
                  <ShoppingBag className="w-4 h-4 text-gold-600" />
                  <span>Update Prices & Stock</span>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-forest/40" />
              </Link>

              <Link
                href="/admin/settings"
                className="flex items-center justify-between p-3 rounded-xl bg-cream-50 hover:bg-cream-100 transition-colors border border-cream-200 text-xs font-semibold text-forest"
              >
                <div className="flex items-center gap-2.5">
                  <Settings className="w-4 h-4 text-gold-600" />
                  <span>Edit Store Info & Hours</span>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-forest/40" />
              </Link>

              <Link
                href="/admin/messages"
                className="flex items-center justify-between p-3 rounded-xl bg-cream-50 hover:bg-cream-100 transition-colors border border-cream-200 text-xs font-semibold text-forest"
              >
                <div className="flex items-center gap-2.5">
                  <MessageSquare className="w-4 h-4 text-gold-600" />
                  <span>Review Inquiries ({unreadMessages})</span>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-forest/40" />
              </Link>
            </div>
          </div>

          {/* Activity Log */}
          <div className="bg-white rounded-2xl p-6 border border-cream-300 shadow-sm space-y-4">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-forest" />
              <h3 className="text-base font-serif font-bold text-forest">
                Recent Admin Activity
              </h3>
            </div>

            {recentActivities.length > 0 ? (
              <div className="space-y-3 text-xs">
                {recentActivities.map((act: any) => (
                  <div key={act.id} className="pb-2.5 border-b border-cream-100 last:border-0 last:pb-0">
                    <div className="flex items-center justify-between text-darkText font-medium">
                      <span className="font-semibold text-forest">{act.action}</span>
                      <span className="text-[10px] text-darkText/50">{formatDate(act.createdAt)}</span>
                    </div>
                    <p className="text-[11px] text-darkText/70 mt-0.5 truncate">{act.details}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-darkText/60">No recent activity logged yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
import type { Metadata } from 'next';
import { Inter, Playfair_Display } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Emerald Grocers | Premium Supermarket & Fresh Food Hall Colombo',
  description:
    'Browse our curated collection of farm-fresh organic produce, artisanal cheeses, bakery goods, and pantry essentials. In-store shopping at 142 Galle Road, Colombo 03.',
  keywords: [
    'Supermarket Colombo',
    'Emerald Grocers',
    'Organic Produce Sri Lanka',
    'Grocery Catalogue',
    'Gourmet Food Hall',
    'Colombo Supermarket',
  ],
  openGraph: {
    title: 'Emerald Grocers | Premium Supermarket Colombo',
    description:
      'Browse fresh produce, daily bakery, pantry staples, and gourmet selections in Colombo.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`scroll-smooth ${inter.variable} ${playfair.variable}`}>
      <body className="min-h-screen flex flex-col bg-lightBg text-darkText antialiased">
        {children}
      </body>
    </html>
  );
}

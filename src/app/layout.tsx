import './globals.css';
import { Inter } from 'next/font/google';
import Link from 'next/link';

const inter = Inter({ 
  subsets: ['latin'],
  variable: '--font-inter',
});

export const metadata = {
  title: 'Allo Fulfillment Engine',
  description: 'Distributed Multi-Warehouse Inventory Allocation Panel',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable}`}>
      <body className="bg-slate-50 text-slate-900 antialiased min-h-screen flex flex-col">
        
        {/* Persistent Shared Global Navigation Navbar */}
        <header className="sticky top-0 z-40 w-full bg-white/80 backdrop-blur-md border-b border-slate-200/80 execution-navigation">
          <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
            <div className="flex items-center space-x-8">
              <Link href="/" className="text-xl font-bold tracking-tight text-slate-900 hover:opacity-90 transition-opacity">
                Allo<span className="text-indigo-600 font-medium">.fulfillment</span>
              </Link>
              <nav className="hidden md:flex space-x-1">
                <Link href="/" className="text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-50 px-3 py-2 rounded-lg transition-all">
                  Dashboard
                </Link>
                <Link href="/products" className="text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-50 px-3 py-2 rounded-lg transition-all">
                  Product Catalog
                </Link>
              </nav>
            </div>
            <div className="flex items-center space-x-3">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-xs font-mono font-bold bg-slate-100 text-slate-600 px-2.5 py-1 rounded-md">
                v1.0.0 Live
              </span>
            </div>
          </div>
        </header>

        {/* Dynamic Inner Page Content Target Injection */}
        <div className="flex-1">
          {children}
        </div>

      </body>
    </html>
  );
}
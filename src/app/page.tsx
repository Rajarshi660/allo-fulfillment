import Link from 'next/link';

export default function DashboardHome() {
  return (
    <main className="p-6 md:p-12 max-w-6xl mx-auto">
      
      {/* Hero Welcome Unit */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-8 md:p-12 shadow-xl border border-slate-800 text-white mb-10 relative overflow-hidden">
        <div className="relative z-10 max-w-2xl">
          <span className="text-xs font-bold uppercase tracking-widest text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-3 py-1 rounded-full">
            System Control Center
          </span>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mt-4 mb-3">
            Inventory Allocation Engine
          </h1>
          <p className="text-slate-400 text-base md:text-lg leading-relaxed">
            Manage concurrent item holds, dynamic distributed stock levels, and real-time cross-warehouse order execution rulesets.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link href="/products" className="bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-sm py-3 px-6 rounded-xl transition-all duration-150 shadow-lg shadow-indigo-600/20 hover:scale-[1.01] active:scale-[0.99]">
              View Active Stock Matrix
            </Link>
          </div>
        </div>
        <div className="absolute right-0 bottom-0 top-0 w-1/3 bg-[radial-gradient(circle_at_bottom_right,rgba(79,70,229,0.15),transparent)] pointer-events-none" />
      </div>

      {/* Analytics Statistics Panel Layout Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
        
        <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Active Fulfillment Warehouses</p>
          <div className="flex items-baseline space-x-2">
            <span className="text-3xl font-bold text-slate-900">2</span>
            <span className="text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">Online</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Monitored SKUs In Catalog</p>
          <div className="flex items-baseline space-x-2">
            <span className="text-3xl font-bold text-slate-900">2</span>
            <span className="text-xs font-medium text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md">Active</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm sm:col-span-2 lg:col-span-1">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Concurrency Lock Holds</p>
          <div className="flex items-baseline space-x-2">
            <span className="text-3xl font-bold text-slate-900">0</span>
            <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">Idle</span>
          </div>
        </div>

      </div>

    </main>
  );
}
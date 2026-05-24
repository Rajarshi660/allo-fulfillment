import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

interface InventoryRelation {
  id: string;
  quantity: number;
  warehouse: {
    name: string;
    location: string;
  };
}

interface ProductWithInventory {
  id: string;
  sku: string;
  name: string;
  price: number;
  inventory: InventoryRelation[];
}

export const revalidate = 0;

export default async function ProductsPage() {
  let products: ProductWithInventory[] = [];
  let errorLoadingData = false;

  try {
    products = await prisma.product.findMany({
      include: {
        inventory: {
          include: {
            warehouse: true,
          },
        },
      },
    }) as unknown as ProductWithInventory[];
  } catch (error) {
    console.error("Database compilation exception handler:", error);
    errorLoadingData = true;
  }

  return (
    <main className="p-6 md:p-12 max-w-6xl mx-auto">
      
      {/* Title Header Blocks */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-6 mb-8 border-b border-slate-200">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Product Catalog Matrix</h1>
          <p className="text-slate-500 text-sm mt-1">Cross-reference SKU volumes directly inside your active cloud warehouses.</p>
        </div>
        <div className="mt-4 sm:mt-0 flex items-center space-x-3">
          <div className="bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs font-semibold px-3 py-1.5 rounded-lg">
            PostgreSQL Real-Time Mode
          </div>
        </div>
      </div>

      {errorLoadingData && (
        <div className="p-4 mb-8 bg-rose-50 border border-rose-100 rounded-xl text-rose-800 text-sm flex items-center space-x-2">
          <span>⚠️ <strong>System Warning:</strong> Failed to load backend databases. Verify environment profile mappings.</span>
        </div>
      )}

      {/* Main Structural Inventory Rendering Engine */}
      {Array.isArray(products) && products.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {products.map((product) => (
            <div key={product.id} className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all duration-200 flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-start mb-4">
                  <span className="font-mono text-xs font-bold bg-slate-100 text-slate-600 px-2.5 py-1 rounded-md">
                    {product.sku}
                  </span>
                  <span className="text-xl font-extrabold text-slate-900">
                    ₹{product.price.toLocaleString('en-IN')}
                  </span>
                </div>

                <h2 className="text-lg font-bold text-slate-800 mb-4 tracking-tight">
                  {product.name}
                </h2>

                <div className="space-y-2.5 mt-2">
                  {product.inventory && product.inventory.map((item) => (
                    <div key={item.id} className="flex justify-between items-center text-sm bg-slate-50/70 p-3 rounded-xl border border-slate-100">
                      <div>
                        <p className="font-semibold text-slate-700">{item.warehouse.name}</p>
                        <p className="text-xs text-slate-400">{item.warehouse.location}</p>
                      </div>
                      <span className={`font-mono font-bold px-2.5 py-1 rounded-md text-xs ${
                        item.quantity > 5 
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' 
                          : 'bg-amber-50 text-amber-700 border border-amber-100'
                      }`}>
                        {item.quantity} items left
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100">
                <button className="w-full bg-slate-900 hover:bg-slate-800 text-white font-medium text-sm py-2.5 rounded-xl transition-all shadow-sm active:scale-[0.99]">
                  Manage Stock Holds
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-16 bg-white border border-slate-200 rounded-2xl shadow-sm">
          <p className="text-slate-400 font-medium">No storage catalog mappings found.</p>
          <p className="text-slate-400 text-xs mt-1">Run <code className="bg-slate-50 px-1.5 py-0.5 rounded text-indigo-600 font-mono font-bold">npx prisma db seed</code> to push structural items.</p>
        </div>
      )}

    </main>
  );
}
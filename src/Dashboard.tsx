// src/Dashboard.tsx
import React, { useMemo } from 'react';
import { Boxes, Warehouse, Wallet, TrendingDown } from 'lucide-react';
import type { Product } from './types';

interface DashboardProps {
    products: Product[];
}

// Helper function to format currency
const formatCurrency = (value: number): string => {
    return value.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 });
};

export const Dashboard: React.FC<DashboardProps> = ({ products }) => {
    // 1. Calculations
    const totalProducts = products.length;
    const totalStock = useMemo(() => 
        products.reduce((acc, curr) => acc + curr.stock, 0), 
        [products]
    );
    const totalValue = useMemo(() => 
        products.reduce((acc, curr) => acc + (curr.price * curr.stock), 0), 
        [products]
    );
    const averageStock = totalProducts > 0 ? Math.round(totalStock / totalProducts) : 0;
    
    // Low stock count (assuming < 10 is low stock, consistent with App.tsx table logic)
    const lowStockCount = useMemo(() => 
        products.filter(p => p.stock < 10).length,
        [products]
    );

    // 2. Rendering Premium Cards
    return (
        // *CHANGE: Updated grid layout to 4 columns for more detail, using the new theme style*
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">

            {/* CARD 1: Total Products (Teal Primary) */}
            <div className="bg-white p-6 rounded-3xl shadow-lg shadow-teal-100/70 border border-slate-100/70 transition-all duration-300 hover:shadow-xl hover:shadow-teal-200/70">
                <div className="flex items-start justify-between">
                    {/* Icon Block - Teal Theme */}
                    <div className="p-3 bg-teal-500 rounded-xl text-white shadow-md shadow-teal-300/60">
                        <Boxes size={24} />
                    </div>
                </div>
                <div className="mt-6">
                    <p className="text-slate-500 text-sm font-medium uppercase tracking-wider">Product SKUs</p>
                    <h3 className="text-3xl font-bold text-teal-600 mt-1">{totalProducts}</h3>
                </div>
            </div>

            {/* CARD 2: Total Stock (Indigo/Teal Gradient) */}
            <div className="bg-white p-6 rounded-3xl shadow-lg shadow-indigo-100/70 border border-slate-100/70 transition-all duration-300 hover:shadow-xl hover:shadow-indigo-200/70">
                <div className="flex items-start justify-between">
                    {/* Icon Block - Gradient Theme */}
                    <div className="p-3 bg-linear-to-br from-indigo-500 to-teal-500 rounded-xl text-white shadow-md shadow-indigo-300/60">
                        <Warehouse size={24} />
                    </div>
                </div>
                <div className="mt-6">
                    <p className="text-slate-500 text-sm font-medium uppercase tracking-wider">Total Units In Stock</p>
                    <h3 className="text-3xl font-bold text-indigo-600 mt-1">{formatCurrency(totalStock)}</h3>
                </div>
            </div>

            {/* CARD 3: Total Inventory Value (Purple/Dollar Theme) */}
            <div className="bg-white p-6 rounded-3xl shadow-lg shadow-purple-100/70 border border-slate-100/70 transition-all duration-300 hover:shadow-xl hover:shadow-purple-200/70">
                <div className="flex items-start justify-between">
                    {/* Icon Block - Purple Theme */}
                    <div className="p-3 bg-purple-500 rounded-xl text-white shadow-md shadow-purple-300/60">
                        <Wallet size={24} />
                    </div>
                </div>
                <div className="mt-6">
                    <p className="text-slate-500 text-sm font-medium uppercase tracking-wider">Current Inventory Value</p>
                    {/* *CHANGE: Use formatCurrency helper* */}
                    <h3 className="text-3xl font-bold text-purple-600 mt-1">${formatCurrency(totalValue)}</h3>
                </div>
            </div>
            
             {/* CARD 4: Low Stock Alert (Amber/Warning Theme) */}
             <div className="bg-white p-6 rounded-3xl shadow-lg shadow-amber-100/70 border border-slate-100/70 transition-all duration-300 hover:shadow-xl hover:shadow-amber-200/70">
                <div className="flex items-start justify-between">
                    {/* Icon Block - Amber Theme */}
                    <div className="p-3 bg-amber-500 rounded-xl text-white shadow-md shadow-amber-300/60">
                        <TrendingDown size={24} />
                    </div>
                    {/* Small Stat: Average Stock */}
                    <div className='text-right'>
                        <p className="text-xs font-semibold text-slate-400">Avg. Stock</p>
                        <p className="text-lg font-bold text-slate-700">{averageStock}</p>
                    </div>
                </div>
                <div className="mt-6">
                    <p className="text-slate-500 text-sm font-medium uppercase tracking-wider">Low Stock SKUs</p>
                    <h3 className="text-3xl font-bold text-amber-600 mt-1">{lowStockCount}</h3>
                </div>
            </div>
        </div>
    );
};
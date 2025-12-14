import React from 'react';
// NOTE: Assuming Product and SortOption types are defined in './types'
import type { Product, SortOption } from './types';
import { Search, ArrowUpDown, Filter, Package } from 'lucide-react';

// Card component for design consistency - Reduced Padding
const Card: React.FC<React.PropsWithChildren<{ className?: string }>> = ({ children, className = '' }) => (
    // CHANGED: Shadow color from indigo-300/50 to teal-300/50 for consistency
    <div className={`bg-white p-4 rounded-2xl shadow-xl shadow-teal-300/50 border border-slate-100 transition-all duration-300 hover:shadow-2xl ${className}`}>
        {children}
    </div>
);

// StatCard component for the dashboard metrics - Reduced sizes
interface StatCardProps {
    title: string;
    value: string | number;
    icon: React.ReactNode;
    color: 'teal' | 'indigo' | 'purple'; // Restricted to harmonized colors
    className?: string; // Allow optional className
}

const StatCard: React.FC<StatCardProps> = ({ title, value, icon, color, className = '' }) => (
    // Reduced p-4 to p-3, and font sizes
    <div className={`flex items-center p-3 bg-white border border-slate-100 rounded-xl shadow-md shadow-slate-100/80 transition-shadow duration-300 hover:shadow-lg ${className}`}>
        {/* Icon Color Harmonized */}
        <div className={`p-2 rounded-full bg-${color}-100/70 text-${color}-600`}>
            {React.isValidElement(icon) ? React.cloneElement(icon as React.ReactElement<any>, { size: 18 }) : icon}
        </div>
        <div className="ml-3">
            <p className="text-xs font-medium text-slate-500">{title}</p>
            <p className="text-lg font-bold text-slate-900">{value}</p>
        </div>
    </div>
);

interface SidebarProps {
    products: Product[];
    searchTerm: string;
    setSearchTerm: (term: string) => void;
    sortOption: SortOption;
    setSortOption: (option: SortOption) => void;
}

// Named export for Sidebar
export const Sidebar: React.FC<SidebarProps> = ({
    products,
    searchTerm,
    setSearchTerm,
    sortOption,
    setSortOption,
}) => {
    // Calculate Dashboard metrics
    const totalProducts = products.length;
    const totalStock = products.reduce((sum, p) => sum + p.stock, 0);
    const inventoryValue = products.reduce((sum, p) => sum + p.price * p.stock, 0);

    return (
        <div >

            {/* 1. Product Catalog Controls (Search & Filter) - TEAL Theme */}
            <div className="space-y-3">
                {/* CHANGED: Border color from indigo-500 to teal-500 */}
                <h3 className="text-lg font-bold text-slate-800 border-l-3 border-teal-500 pl-2">Catalog Controls</h3>

                {/* Search Bar */}
                <Card className="p-2 border  border-teal-500">
                    <div className="relative flex-1 group">
                        {/* CHANGED: Icon focus color from indigo-500 to teal-500 */}
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-teal-500 transition-colors" size={16} />
                        <input
                            type="text"
                            placeholder="Search by product name"
                            // CHANGED: Ring focus color from indigo-500 to teal-500
                            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500/30 transition-all outline-none text-sm text-slate-700 placeholder:text-slate-400"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </Card>

                {/* Sort Filter */}
                <Card className="p-2 border  border-teal-500">
                    <div className="relative flex items-center">
                        <Filter className="absolute left-3 text-slate-400" size={14} />
                        <select
                            // CHANGED: Ring focus color from indigo-500 to teal-500
                            className="w-full pl-8 pr-8 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-600 appearance-none focus:ring-2 focus:ring-teal-500/30 cursor-pointer outline-none transition-all"
                            value={sortOption}
                            onChange={(e) => setSortOption(e.target.value as SortOption)}
                        >
                            <option value="price-asc">Sort: Price Low to High</option>
                            <option value="price-desc">Sort: Price High to Low</option>
                            <option value="stock-asc">Sort: Stock Low to High</option>
                            <option value="stock-desc">Sort: Stock High to Low</option>
                        </select>
                        <ArrowUpDown className="absolute right-3 text-slate-400 pointer-events-none" size={12} />
                    </div>
                </Card>
            </div>

            <div className="border-t border-slate-100 pt-6" />

            {/* 2. Dashboard Overview Section (Stats) - Harmonized Theme (Teal/Indigo/Purple) */}
            <div className="space-y-3">
                {/* CHANGED: Border color from indigo-500 to teal-500 */}
                <h3 className="text-lg font-bold text-slate-800 border-l-3 border-teal-500 pl-2">Dashboard Overview</h3>
                <div className="space-y-3">
                    <StatCard className="border border-teal-500"
                        title="Total Products"
                        value={totalProducts}
                        icon={<Package />}
                        color="teal" // CHANGED: from indigo to teal
                    />
                    <StatCard className="border border-teal-500"
                        title="Total Stock"
                        value={totalStock.toLocaleString()}
                        icon={<div className="font-bold text-lg leading-none">#</div>}
                        color="indigo" // CHANGED: from purple to indigo
                    />
                    <StatCard className="border border-teal-500"
                        title="Inventory Value"
                        value={`$${inventoryValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
                        icon={<div className="font-bold text-lg leading-none">$</div>}
                        color="purple" // CHANGED: from pink to purple
                    />
                </div>
            </div>
        </div>
    );
};
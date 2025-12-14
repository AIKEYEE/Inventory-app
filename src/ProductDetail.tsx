import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import type { Product } from './types';
import { doc, getDoc } from 'firebase/firestore';
import { db } from './firebase';
import { ArrowLeft, DollarSign, Archive, Tag } from 'lucide-react';

// Card component for design consistency (copied from App.tsx/Sidebar.tsx)
const Card: React.FC<React.PropsWithChildren<{ className?: string }>> = ({ children, className = '' }) => (
    <div className={`bg-white p-6 rounded-3xl shadow-xl shadow-teal-300/50 border border-slate-100 transition-all duration-300 ${className}`}>
        {children}
    </div>
);

// Helper function to get the stock status badge classes
const getStockStatus = (stock: number) => {
    if (stock < 10) return { text: 'Low Stock', color: 'bg-amber-100 text-amber-700' };
    if (stock < 50) return { text: 'Moderate Stock', color: 'bg-indigo-100 text-indigo-700' };
    return { text: 'In Stock', color: 'bg-emerald-100 text-emerald-700' };
};

const ProductDetail: React.FC = () => {
    // React Router ၏ useParams() ကိုသုံးပြီး URL မှ Product ID ကို ရယူခြင်း
    const { id } = useParams<{ id: string }>();
    const [product, setProduct] = useState<Product | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchProduct = async () => {
            if (!id) return;

            try {
                const docRef = doc(db, 'products', id);
                const docSnap = await getDoc(docRef);

                if (docSnap.exists()) {
                    setProduct({ id: docSnap.id, ...docSnap.data() } as Product);
                    setError(null);
                } else {
                    setError("Product not found.");
                }
            } catch (err) {
                console.error("Error fetching product details:", err);
                setError("Failed to load product details.");
            } finally {
                setLoading(false);
            }
        };
        fetchProduct();
    }, [id]);

    // Loading & Error States
    if (loading) return <div className="text-center py-20 text-xl font-medium text-teal-600">Loading Product...</div>;
    if (error) return <div className="text-center py-20 text-xl font-medium text-red-600">{error}</div>;
    if (!product) return null; // Should be handled by error state, but for safety

    const status = getStockStatus(product.stock);

    return (
        <div className="max-w-4xl mx-auto py-12">
            <Link to="/" className="inline-flex items-center gap-2 text-teal-600 hover:text-teal-800 transition-colors font-medium mb-8">
                <ArrowLeft size={20} /> Back to Inventory
            </Link>

            <Card className="p-8">
                <div className="flex flex-col md:flex-row gap-8">
                    {/* Product Image / Placeholder */}
                    <div className="shrink-0">
                        <img
                            src={product.image || 'https://via.placeholder.com/250/f0f4f8/94a3b8?text=Product+Image'}
                            alt={product.name}
                            className="w-full md:w-64 h-64 object-cover rounded-xl shadow-xl shadow-slate-200/80 border-4 border-white"
                            onError={(e) => (e.currentTarget.src = 'https://via.placeholder.com/250/f0f4f8/94a3b8?text=Product+Image')}
                        />
                    </div>
                    
                    {/* Product Information */}
                    <div className="flex-1">
                        <h1 className="text-4xl font-extrabold text-slate-900 mb-2">{product.name}</h1>
                        <p className="text-slate-500 mb-6">{product.description || 'No detailed description available.'}</p>

                        {/* Stats Grid */}
                        <div className="grid grid-cols-2 gap-4 mb-6 border-t border-slate-100 pt-4">
                            {/* Price */}
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-teal-100 text-teal-600 rounded-lg"><DollarSign size={20} /></div>
                                <div>
                                    <p className="text-sm font-medium text-slate-500">Price</p>
                                    <p className="text-2xl font-bold text-teal-700">${product.price.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
                                </div>
                            </div>
                            {/* Stock */}
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-indigo-100 text-indigo-600 rounded-lg"><Archive size={20} /></div>
                                <div>
                                    <p className="text-sm font-medium text-slate-500">Stock Count</p>
                                    <p className="text-2xl font-bold text-indigo-700">{product.stock.toLocaleString()}</p>
                                </div>
                            </div>
                        </div>

                        {/* Status Badge and SKU */}
                        <div className="flex items-center gap-4">
                            <span className={`text-sm font-bold uppercase tracking-wide px-3 py-1.5 rounded-full ${status.color}`}>
                                {status.text}
                            </span>
                            <div className="flex items-center gap-2 text-slate-500">
                                <Tag size={16} />
                                <span className="text-sm font-semibold">SKU: {product.id.slice(0, 8)}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </Card>
        </div>
    );
};

export default ProductDetail;
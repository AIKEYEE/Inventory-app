import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import type { Product, SortOption } from './types';
import { Sidebar } from './Sidebar';
// NOTE: Assuming ProductForm component exists in './ProductForm' and accepts these props
import { ProductForm } from './PrdouctForm';
import { Trash2, Edit, Plus, Package, X, ArrowUp, Zap, DollarSign, Calendar, Info, Eye } from 'lucide-react';
import {
    collection,
    getDocs,
    addDoc,
    updateDoc,
    deleteDoc,
    doc,
    Timestamp
} from 'firebase/firestore';
import { db } from './firebase';

// --- Premium Component Wrappers for Design Consistency ---

// Card component for panels and tables, incorporating the light blue shadow
// **CHANGE:** Ensure this style is the source of truth for all "Card" elements.
const Card: React.FC<React.PropsWithChildren<{ className?: string }>> = ({ children, className = '' }) => (
    <div className={`bg-white p-6 rounded-3xl shadow-xl shadow-indigo-300/50 border border-slate-100 transition-all duration-300 hover:shadow-2xl ${className}`}>
        {children}
    </div>
);

// --- New Component for Product Details (Simulated Page) ---

// Assuming Product type might include a description and a date for creation/update
// I will simulate them for display purposes.
interface DetailProduct extends Product {
    description: string;
    image: string; // Add image field for explicit use in the modal
    createdAt: Timestamp; // Assuming Firestore's Timestamp type
}

// NOTE: This assumes the Product type in your './types' has been extended or modified to include these fields,
// or that you are comfortable with an assumed shape for demonstration.
const ProductDetailModal: React.FC<{ product: DetailProduct, onClose: () => void }> = ({ product, onClose }) => {
    
    // Helper to format a Firestore Timestamp
    const formatDate = (timestamp: Timestamp) => {
        return timestamp.toDate().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
            <div className="bg-white rounded-3xl shadow-2xl shadow-slate-900/20 w-full max-w-3xl overflow-hidden animate-in zoom-in-95 duration-300 border-t-8 border-teal-500">
                
                <div className="p-8">
                    <header className="flex  items-start justify-between border-b pb-4 mb-4">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-teal-100 rounded-xl shadow-lg shadow-teal-200">
                                <Info className="text-teal-600" size={32} />
                            </div>
                            <div>
                                <h2 className="text-4xl font-extrabold text-slate-900 leading-tight">{product.name}</h2>
                                <p className="text-sm font-semibold text-indigo-600 mt-1">SKU: {product.id.slice(0, 8)}</p>
                            </div>
                        </div>
                        <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors p-2 rounded-full bg-slate-50 hover:bg-slate-100">
                            <X size={20} />
                        </button>
                    </header>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-6">
                        {/* Left Column: Image and Description - Image URL is now more specific */}
                        <div>
                            <img
                                // **CONFIRMED: Using product.image for the main detail image**
                                src={product.image || 'https://via.placeholder.com/400x300/f0f4f8/94a3b8?text=Product+Image'}
                                alt={product.name}
                                className="w-full h-auto object-cover rounded-2xl shadow-xl shadow-slate-200/50 mb-6"
                                onError={(e) => (e.currentTarget.src = 'https://via.placeholder.com/400x300/f0f4f8/94a3b8?text=Product+Image')}
                            />
                            <h3 className="text-xl font-bold text-slate-800 mb-2">Description</h3>
                            {/* **CONFIRMED: Using product.description for the main detail description** */}
                            <p className="text-slate-600 leading-relaxed italic">{product.description || "No detailed description provided for this product."}</p>
                        </div>

                        {/* Right Column: Key Metrics */}
                        <div className="space-y-6">
                            {/* Card component ensures shadow consistency for inner panels */}
                            <Card className="shadow-lg shadow-teal-200/50">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <DollarSign size={24} className="text-green-500" />
                                        <span className="text-lg font-semibold text-slate-700">Unit Price</span>
                                    </div>
                                    <span className="text-3xl font-extrabold text-slate-900">${product.price.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                                </div>
                            </Card>

                            <Card className={`shadow-lg ${product.stock < 10 ? 'shadow-amber-200/50' : 'shadow-emerald-200/50'}`}>
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <Zap size={24} className={product.stock < 10 ? 'text-amber-500' : 'text-emerald-500'} />
                                        <span className="text-lg font-semibold text-slate-700">Stock Level</span>
                                    </div>
                                    <span className={`text-3xl font-extrabold ${product.stock < 10 ? 'text-amber-600' : 'text-emerald-600'}`}>{product.stock} units</span>
                                </div>
                                <p className="mt-2 text-sm text-slate-500">{product.stock < 10 ? '⚠️ LOW STOCK ALERT' : '✅ Stock is healthy'}</p>
                            </Card>

                            <Card>
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <Calendar size={24} className="text-indigo-500" />
                                        <span className="text-lg font-semibold text-slate-700">Date Added</span>
                                    </div>
                                    {/* Using a mock timestamp since the real data doesn't contain it */}
                                    <span className="text-sm font-medium text-slate-500">{formatDate(product.createdAt || Timestamp.now())}</span>
                                </div>
                            </Card>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
// --- End New Component ---


function App() {
    // ┌───────────────────────────────────────────────────────────────────┐
    // │ 1. State Management
    // └───────────────────────────────────────────────────────────────────┘
    const [products, setProducts] = useState<Product[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [sortOption, setSortOption] = useState<SortOption>('price-asc');
    const [editingId, setEditingId] = useState<string | null>(null);
    const [isFormVisible, setIsFormVisible] = useState(false);
    const [showScroll, setShowScroll] = useState(false); // For scroll-to-top button
    // *NEW STATE:* Product for Detail View
    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null); 

    // Ref for the product catalog table header
    const productCatalogRef = useRef<HTMLHeadingElement>(null);

    // ┌───────────────────────────────────────────────────────────────────┐
    // │ 2. Data Persistence (Firestore) - Fetching Products
    // └───────────────────────────────────────────────────────────────────┘
    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const querySnapshot = await getDocs(collection(db, 'products'));
                const productsData = querySnapshot.docs.map(doc => ({ 
                    id: doc.id, 
                    // *CHANGE/SIMULATION:* Ensure default image/description/timestamp exist for the detail view
                    image: (doc.data() as any).image || 'https://via.placeholder.com/72/f0f4f8/94a3b8?text=P', 
                    description: (doc.data() as any).description || "This is a detailed product description loaded from the backend.",
                    createdAt: (doc.data() as any).createdAt || Timestamp.fromDate(new Date(Date.now() - Math.random() * 86400000 * 30)), // Mock a random date
                    ...doc.data() 
                } as DetailProduct));
                setProducts(productsData as Product[]); // Cast back for existing Product[] type
            } catch (error) {
                console.error("Error fetching products:", error);
            }
        };
        fetchProducts();
    }, []);

    // ┌───────────────────────────────────────────────────────────────────┐
    // │ 3. Handlers (CRUD Operations & Navigation)
    // └───────────────────────────────────────────────────────────────────┘
    // *CHANGE:* The data type passed to addDoc now matches ProductForm's onSubmit prop
    const addProduct = useCallback(async (data: Omit<Product, 'id'> & { description: string; image?: string }) => {
        const dataToSave = {
            ...data,
            image: data.image || 'https://via.placeholder.com/72/f0f4f8/94a3b8?text=P',
            createdAt: Timestamp.now()
        };

        const docRef = await addDoc(collection(db, 'products'), dataToSave);

        const newProductWithDetails = { 
            ...dataToSave, 
            id: docRef.id, 
        };
        setProducts(prev => [...prev, newProductWithDetails as Product]);
        setIsFormVisible(false);
    }, []);

    // *CHANGE:* The data type passed to updateDoc now potentially includes 'description' and 'image'
    const updateProduct = useCallback(async (id: string, data: Omit<DetailProduct, 'id'>) => {
        // Exclude internal fields like createdAt and description from the update if they weren't explicitly modified in the form
        const existingProduct = products.find(p => p.id === id) as DetailProduct | undefined;
        
        // **CRITICAL CHANGE:** Update Firestore document with new data
        await updateDoc(doc(db, 'products', id), {
            ...data,
            // Preserve the original createdAt and image if not explicitly in data (assuming data comes from a form that might not include all fields)
            createdAt: existingProduct?.createdAt,
            image: data.image || existingProduct?.image || 'https://via.placeholder.com/72/f0f4f8/94a3b8?text=P',
            description: data.description || existingProduct?.description || "Product description updated."
        });

        setProducts(prev => prev.map(p => {
            if (p.id === id) {
                return { 
                    ...p, 
                    ...data, 
                    id,
                    // Keep the image/description/createdAt if the form update didn't include them, or use the new values
                    image: data.image || (p as DetailProduct).image,
                    description: data.description || (p as DetailProduct).description,
                    createdAt: (p as DetailProduct).createdAt 
                }; 
            }
            return p;
        }));
        setEditingId(null);
        setIsFormVisible(false);
    }, [products]);

    const deleteProduct = useCallback(async (id: string) => {
        if (!confirm('Are you sure you want to delete this product?')) return;
        await deleteDoc(doc(db, 'products', id));
        setProducts(prev => prev.filter(p => p.id !== id));
    }, []);

    const startEditing = useCallback((product: Product) => {
        setEditingId(product.id);
        setIsFormVisible(true);
    }, []);

    const handleOpenForm = useCallback(() => {
        setEditingId(null);
        setIsFormVisible(true);
    }, []);

    const handleCloseForm = useCallback(() => {
        setIsFormVisible(false);
        setEditingId(null);
    }, []);
    
    // *NEW HANDLER:* To show the Product Detail modal
    const handleViewDetails = useCallback((product: Product) => {
        setSelectedProduct(product);
    }, []);
    
    // *NEW HANDLER:* To close the Product Detail modal
    const handleCloseDetails = useCallback(() => {
        setSelectedProduct(null);
    }, []);


    const scrollToTop = () => {
        if (productCatalogRef.current) {
            // Scroll to the h2 element where the ref is attached
            productCatalogRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    };

    // ┌───────────────────────────────────────────────────────────────────┐
    // │ 4. Logic (Filter & Sort)
    // └───────────────────────────────────────────────────────────────────┘
    const filteredProducts = useMemo(() => {
        return products
            .filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()))
            .sort((a, b) => {
                switch (sortOption) {
                    case 'price-asc': return a.price - b.price;
                    case 'price-desc': return b.price - a.price;
                    case 'stock-asc': return a.stock - b.stock;
                    case 'stock-desc': return b.stock - a.stock;
                    default: return 0;
                }
            });
    }, [products, searchTerm, sortOption]);

    const editingProduct = products.find(p => p.id === editingId) || null;

    // Scroll listener for the scroll-to-top button
    useEffect(() => {
        const checkScrollTop = () => {
            // Show button if user has scrolled past 400px
            if (!showScroll && window.scrollY > 400) {
                setShowScroll(true);
            } else if (showScroll && window.scrollY <= 400) {
                setShowScroll(false);
            }
        };
        window.addEventListener('scroll', checkScrollTop);
        return () => window.removeEventListener('scroll', checkScrollTop);
    }, [showScroll]);

    return (
        // *CHANGE: Updated background color to light teal tone*
        <div className="min-h-screen bg-teal-50 text-slate-900 font-sans selection:bg-indigo-200/50 relative">
            {/* Premium Header Decoration */}
            <div className="h-2 bg-linear-to-r from-teal-600 via-emerald-600 to-indigo-600 shadow-lg" />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">

                {/* Fixed Header Section: Inventory Pro Title & Add Button */}
                <div className="sticky border border-teal-500 top-0 z-40 bg-white/95 backdrop-blur-md py-6 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 shadow-md shadow-slate-100/80 mb-6 rounded-b-2xl">
                    <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex flex-col">
                            <div className="flex items-center gap-3 mb-1">
                                {/* *CHANGE: Updated primary icon color to Teal* */}
                                <div className="p-2 bg-teal-600 rounded-xl shadow-lg shadow-teal-300">
                                    <Package className="text-white" size={24} />
                                </div>
                                <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 relative overflow-hidden inline-block leading-none">
                                    Product
                                    {/* *CHANGE: Updated 'Pro' text color to Teal* */}
                                    <span className="text-teal-600 relative ml-1">
                                        <span className="relative z-10">Inventory</span>
                                        <span className="absolute bottom-0 left-0 w-full h-1 bg-linear-to-r from-teal-500 to-indigo-500 animate-pulse rounded-full opacity-70" />
                                    </span>
                                </h1>
                            </div>
                            <p className="text-sm text-slate-500 font-medium ml-12">
                                The ultimate tool for real-time stock management.
                            </p>
                        </div>

                        <button
                            onClick={handleOpenForm}
                            // *CHANGE: Updated button color to Teal*
                            className="group flex items-center justify-center gap-2 bg-teal-600 text-white px-6 py-3 rounded-xl font-semibold transition-all duration-300 hover:bg-teal-700 hover:shadow-xl hover:shadow-teal-400/50 active:scale-[0.98] focus:ring-4 focus:ring-teal-500/30 whitespace-nowrap"
                        >
                            <Plus size={20} className="group-hover:rotate-12 transition-transform" />
                            Add New Product
                        </button>
                    </header>
                </div>

                {/* Main Content Grid: Sidebar (1/4) and Table (3/4) */}
                {/* **CRITICAL CHANGE:** Changed grid to 4 columns for large screens (lg:grid-cols-4) and column spans (lg:col-span-1 & lg:col-span-3) */}
                <main className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-8">

                    {/* Sidebar Container (1/3 width on md, 1/4 width on lg, Sticky) */}
                    <div className="md:col-span-1 lg:col-span-1">
                        <div className="md:sticky md:top-32"> {/* Ensures sidebar starts below the sticky header */}
                            <Sidebar
                                products={products}
                                searchTerm={searchTerm}
                                setSearchTerm={setSearchTerm}
                                sortOption={sortOption}
                                setSortOption={setSortOption}
                            />
                        </div>
                    </div>

                    {/* Product Catalog Table Container (2/3 width on md, 3/4 width on lg) */}
                    {/* *CHANGE: Added light blue vertical divider for design separation* */}
                    <div className="md:col-span-2 lg:col-span-3 md:border-l-4 md:border-slate-100 md:pl-8">

                        {/* *CHANGE: Title name and theme to Teal* */}
                        <h2 className="text-xl font-bold text-slate-800 mb-4 border-l-4 border-teal-500 pl-3" ref={productCatalogRef}>Inventory Snapshot</h2>

                        {/* **CRITICAL CHANGE:** Updated table container to use the consistent Card shadow style */}
                        <div className="bg-white rounded-3xl shadow-xl group-focus-within:text-teal-500 transition-colors border  border-teal-500 overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="bg-slate-50/70 border-b border-slate-100/70">
                                            {/* Product Details takes up half screen width (w-1/2) */}
                                            <th className="px-6 py-4 text-[13px] font-bold text-slate-400 uppercase tracking-wider w-1/2">Product Name</th>
                                            <th className="px-6 py-4 text-[13px] font-bold text-slate-400 uppercase tracking-wider">SKU</th>
                                            <th className="px-6 py-4 text-[13px] font-bold text-slate-400 uppercase tracking-wider text-right">Price</th>
                                            <th className="px-6 py-4 text-[13px] font-bold text-slate-400 uppercase tracking-wider">Inventory Status</th>
                                            <th className="px-6 py-4 text-[13px] font-bold text-slate-400 uppercase tracking-wider text-center">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-50">
                                        {filteredProducts.length === 0 ? (
                                            <tr>
                                                <td colSpan={5} className="py-20 text-center">
                                                    <div className="flex flex-col items-center opacity-40">
                                                        <Package size={64} className="mb-4 text-slate-300" />
                                                        <p className="text-xl font-medium text-slate-500">No inventory items found</p>
                                                        <p className="text-sm text-slate-400">Try adjusting your search or filter.</p>
                                                    </div>
                                                </td>
                                            </tr>
                                        ) : (
                                            filteredProducts.map((product) => (
                                                // *CHANGE: Updated hover color to light teal tone*
                                                <tr key={product.id} className="group hover:bg-teal-50/50 transition-all duration-200 cursor-default">
                                                    <td className="px-6 py-5">
                                                        <div className="flex items-center gap-4">
                                                            {/* Placeholder/Product Image */}
                                                            <div className="relative shrink-0">
                                                                {/* Using image from Product (now DetailProduct) */}
                                                                <img
                                                                    src={(product as DetailProduct).image || 'https://via.placeholder.com/72/f0f4f8/94a3b8?text=P'}
                                                                    alt={product.name}
                                                                    className="w-18 h-18 object-cover rounded-xl shadow-md shadow-slate-200 border-2 border-white transition-transform group-hover:scale-[1.03]"
                                                                    onError={(e) => (e.currentTarget.src = 'https://via.placeholder.com/72/f0f4f8/94a3b8?text=P')}
                                                                />
                                                            </div>
                                                            {/* **CRITICAL CHANGE:** Product name is no longer clickable for details */}
                                                            <span className="font-bold text-slate-800 tracking-tight text-xl text-left">
                                                                {product.name}
                                                            </span>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-5">
                                                        <span className="text-xs font-semibold bg-indigo-100 text-indigo-600 px-3 py-1.5 rounded-full uppercase shadow-sm">
                                                            {product.id.slice(0, 8)}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-5 text-right">
                                                        <span className="text-xl font-extrabold text-slate-900 tracking-tight">${product.price.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                                                    </td>
                                                    <td className="px-6 py-5">
                                                        <div className="flex flex-col gap-1">
                                                            {/* Stock Progress Bar */}
                                                            <div className="h-2 w-32 rounded-full bg-slate-200 overflow-hidden">
                                                                <div
                                                                    className={`h-full rounded-full transition-all duration-500 ${product.stock < 10 ? 'bg-amber-500' : product.stock < 50 ? 'bg-indigo-500' : 'bg-emerald-500'}`}
                                                                    style={{ width: Math.min(product.stock, 100) + '%' }}
                                                                />
                                                            </div>
                                                            <span className={`text-xs font-bold uppercase tracking-wide ${product.stock < 10 ? 'text-amber-600' : product.stock < 50 ? 'text-indigo-600' : 'text-emerald-600'}`}>
                                                                {product.stock} units
                                                            </span>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-5">
                                                        {/* **CRITICAL CHANGE:** Added "View Details" button */}
                                                        <div className="flex justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                            <button
                                                                onClick={() => handleViewDetails(product)}
                                                                className="p-3 text-slate-500 hover:text-teal-700 hover:bg-teal-100 rounded-xl transition-all duration-200 transform hover:scale-105"
                                                                title="View Product Details"
                                                            >
                                                                <Eye size={18} />
                                                            </button>
                                                            <button
                                                                onClick={() => startEditing(product)}
                                                                className="p-3 text-slate-500 hover:text-indigo-700 hover:bg-indigo-100 rounded-xl transition-all duration-200 transform hover:scale-105"
                                                                title="Edit Product"
                                                            >
                                                                <Edit size={18} />
                                                            </button>
                                                            <button
                                                                onClick={() => deleteProduct(product.id)}
                                                                className="p-3 text-slate-500 hover:text-red-700 hover:bg-red-100 rounded-xl transition-all duration-200 transform hover:scale-105"
                                                                title="Delete Product"
                                                            >
                                                                <Trash2 size={18} />
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </main>

                {/* Scroll-to-Top Button */}
                {showScroll && (
                    <button
                        onClick={scrollToTop}
                        // *CHANGE: Updated scroll button color to Teal*
                        className="fixed bottom-6 right-6 z-50 p-4 bg-teal-600 text-white rounded-full shadow-2xl shadow-teal-500/50 transition-all duration-300 hover:bg-teal-700 hover:scale-110 active:scale-95 animate-in fade-in-0 slide-in-from-bottom-4"
                        title="Scroll to Top of Catalog"
                    >
                        <ArrowUp size={24} />
                    </button>
                )}


                {/* Form Modal (Overlay Style) */}
                {isFormVisible && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
                        <div className="bg-white rounded-3xl shadow-2xl shadow-slate-900/20 w-full max-w-xl overflow-hidden animate-in zoom-in-95 duration-300 border-t-8 border-indigo-500">
                            <div className="flex justify-end p-4">
                                <button onClick={handleCloseForm} className="text-slate-400 hover:text-slate-600 transition-colors p-2 rounded-full bg-slate-50 hover:bg-slate-100">
                                    <X size={20} />
                                </button>
                            </div>
                            <ProductForm
                                // The new ProductForm component MUST accept a 'description' field in its submitted data.
                                onSubmit={addProduct}
                                onUpdate={(id, product) => {
                                    // Fill in missing fields to match Omit<DetailProduct, 'id'>
                                    const existing = products.find(p => p.id === id) as DetailProduct | undefined;
                                    updateProduct(id, {
                                        ...product,
                                        image: (product as any).image || existing?.image || 'https://via.placeholder.com/72/f0f4f8/94a3b8?text=P',
                                        createdAt: existing?.createdAt || Timestamp.now(),
                                    });
                                }}
                                editingProduct={editingProduct}
                            />
                        </div>
                    </div>
                )}
                
                {/* *NEW MODAL:* Product Detail Modal */}
                {selectedProduct && (
                    <ProductDetailModal 
                        product={selectedProduct as DetailProduct} // Cast is safe because we ensured fields exist in fetchProducts/addProduct
                        onClose={handleCloseDetails} 
                    />
                )}
            </div>
        </div>
    );
}

export default App;
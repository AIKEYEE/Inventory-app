// src/ProductForm.tsx
import React, { useState, useEffect } from 'react';
// NOTE: Assuming Product type is defined in './types'
import type { Product } from './types';
import { Save, Box } from 'lucide-react';

// NOTE: Omit<Product, 'id'> သည် name, price, stock, image ပါဝင်သည် (အသစ်ထည့်သော description လိုအပ်သည်)
// ProductForm သည် DetailProduct ၏ အစိတ်အပိုင်းများကို လိုအပ်သောကြောင့် DetailProduct အနေဖြင့် စဉ်းစားပါသည်။
interface ProductFormProps {
    // 💡 Add 'description' to the Omit<Product, 'id'> type if Product type doesn't contain it yet.
    // Assuming Product form data now requires name, price, stock, image, AND description.
    onSubmit: (product: Omit<Product, 'id'> & { description: string }) => void;
    onUpdate: (id: string, product: Omit<Product, 'id'> & { description: string }) => void;
    editingProduct: (Product & { description?: string }) | null;
}

export const ProductForm: React.FC<ProductFormProps> = ({ onSubmit, onUpdate, editingProduct }) => {
    // 1. State Management
    const [formData, setFormData] = useState({
        name: '',
        price: '',
        stock: '',
        image: '',
        // ✅ CHANGE 1: description state အသစ်ထည့်သွင်းခြင်း
        description: '' 
    });

    // 2. Populate form if editing
    useEffect(() => {
        if (editingProduct) {
            setFormData({
                name: editingProduct.name,
                price: editingProduct.price.toString(),
                stock: editingProduct.stock.toString(),
                image: editingProduct.image ?? '',
                // ✅ CHANGE 2: editingProduct မှ description ကို ယူသုံးခြင်း
                description: editingProduct.description ?? ''
            });
        } else {
            // Reset state
            setFormData({ name: '', price: '', stock: '', image: '', description: '' });
        }
    }, [editingProduct]);

    // 3. Form Submission Logic
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        
        // Validation (Simple check if numbers are valid)
        const parsedPrice = parseFloat(formData.price);
        const parsedStock = parseInt(formData.stock);

        if (isNaN(parsedPrice) || isNaN(parsedStock) || parsedPrice < 0 || parsedStock < 0) {
            alert("Please enter valid positive numbers for Price and Stock.");
            return;
        }

        // ✅ CHANGE 3: description ကို productData ထဲသို့ ထည့်သွင်းခြင်း
        const productData = {
            name: formData.name,
            price: parsedPrice,
            stock: parsedStock,
            image: formData.image || 'https://via.placeholder.com/72/f0f4f8/94a3b8?text=P',
            description: formData.description.trim() || 'This product was added without a specific description.'
        };

        if (editingProduct) {
            // NOTE: TypeScript ၏ error မှ ကင်းလွတ်ရန် productData ကို Type Cast လုပ်ရန် လိုအပ်နိုင်ပါသည်။
            onUpdate(editingProduct.id, productData as any); 
        } else {
            onSubmit(productData as any);
        }
    };

    // --- Premium UI Rendering ---
    const isEditing = !!editingProduct;

    return (
        <div className="bg-white p-8 sm:p-10 rounded-3xl relative">
            
            {/* Title Section */}
            <div className="flex items-center gap-3 mb-6">
                <div className={`p-3 rounded-xl shadow-lg shadow-indigo-300/50 ${isEditing ? 'bg-teal-600' : 'bg-teal-600'}`}>
                    <Box className="text-white" size={20} />
                </div>
                <h2 className="text-2xl font-bold text-slate-800 tracking-tight border-b-2 border-indigo-100 pb-1">
                    {isEditing ? 'Edit Product Details' : 'Add New Inventory Item'}
                </h2>
            </div>

            {/* Form Layout */}
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
                
                {/* 1. Name */}
                <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Product Name <span className="text-red-500">*</span></label>
                    <input
                        required
                        type="text"
                        placeholder="e.g., Ceramic Coffee Mug"
                        className="w-full border border-slate-200 rounded-xl p-3 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all duration-200"
                        value={formData.name}
                        onChange={e => setFormData({ ...formData, name: e.target.value })}
                    />
                </div>

                {/* 2. Image URL */}
                <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Image URL (Optional)</label>
                    <input
                        type="url"
                        placeholder="https://example.com/image.jpg"
                        className="w-full border border-slate-200 rounded-xl p-3 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all duration-200"
                        value={formData.image}
                        onChange={e => setFormData({ ...formData, image: e.target.value })}
                    />
                </div>

                {/* 3. Price */}
                <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Price ($) <span className="text-red-500">*</span></label>
                    <input
                        required
                        type="number"
                        min="0"
                        step="0.01"
                        placeholder="0.00"
                        className="w-full border border-slate-200 rounded-xl p-3 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all duration-200"
                        value={formData.price}
                        onChange={e => setFormData({ ...formData, price: e.target.value })}
                    />
                </div>

                {/* 4. Stock Quantity */}
                <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Stock Quantity <span className="text-red-500">*</span></label>
                    <input
                        required
                        type="number"
                        min="0"
                        step="1"
                        placeholder="0"
                        className="w-full border border-slate-200 rounded-xl p-3 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all duration-200"
                        value={formData.stock}
                        onChange={e => setFormData({ ...formData, stock: e.target.value })}
                    />
                </div>
                
                {/* 5. Description (Full width) */}
                <div className="md:col-span-2"> 
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Product Description (Details)</label>
                    <textarea
                        rows={3}
                        placeholder="Provide a detailed description of the product features, usage, and material..."
                        // ✅ CHANGE 4: description state ကို ချိတ်ဆက်ခြင်း
                        className="w-full border border-slate-200 rounded-xl p-3 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all duration-200 resize-none"
                        value={formData.description}
                        onChange={e => setFormData({ ...formData, description: e.target.value })}
                    />
                </div>

                {/* 6. Submit Button */}
                <div className="md:col-span-2 pt-4">
                   <button
                      type="submit"
                      className={`w-full flex items-center justify-center gap-2 text-white font-bold py-3 px-4 rounded-xl shadow-lg transition-all duration-300 active:scale-[0.99] focus:ring-4 ${
                          isEditing 
                              // ⭐️ EDITING: Orange (or Indigo) theme ကို အပြည့်အဝ သုံးခြင်း
                              ? 'bg-teal-600 hover:bg-teal-700 shadow-teal-300/60 focus:ring-teal-500/30'
                              // ⭐️ NEW PRODUCT: Teal theme ကို အပြည့်အဝ သုံးခြင်း
                              : 'bg-teal-600 hover:bg-teal-700 shadow-teal-300/60 focus:ring-teal-500/30'
                      }`}
                  >
                        <Save size={20} className="transform group-hover:scale-105 transition-transform" />
                        {isEditing ? 'Save Changes' : 'Add Product to Inventory'}
                    </button>
                </div>
            </form>
        </div>
    );
};
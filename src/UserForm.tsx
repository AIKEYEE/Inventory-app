// src/UserForm.tsx
import React, { useState, useEffect } from 'react';
// NOTE: Assuming User type is defined in './types'
import type { User } from './types';
import { X, UserPlus, Save, Mail, Briefcase } from 'lucide-react';

interface UserFormProps {
    onSubmit: (user: Omit<User, 'id'>) => void;
    onUpdate: (id: string, user: Omit<User, 'id'>) => void;
    editingUser: User | null;
    onCancel: () => void;
}

// Helper function for Role styling (optional: can be used for badges)
// (Removed unused getRoleColor function)

export const UserForm: React.FC<UserFormProps> = ({ onSubmit, onUpdate, editingUser, onCancel }) => {
    // 1. State Management
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        role: ''
    });

    // 2. Populate form if editing
    useEffect(() => {
        if (editingUser) {
            setFormData({
                name: editingUser.name,
                email: editingUser.email,
                role: editingUser.role
            });
        } else {
            // Reset state when form is used for adding new user
            setFormData({ name: '', email: '', role: '' });
        }
    }, [editingUser]);

    // 3. Form Submission Logic
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        
        // Basic Validation
        if (!formData.name.trim() || !formData.email.trim() || !formData.role.trim()) {
            alert("Please fill out all required fields.");
            return;
        }

        const userData = {
            name: formData.name.trim(),
            email: formData.email.trim(),
            role: formData.role.trim()
        };

        if (editingUser) {
            onUpdate(editingUser.id, userData);
        } else {
            onSubmit(userData);
        }
    };

    // --- Premium UI Rendering ---
    const isEditing = !!editingUser;

    return (
        // *Premium Card Style*
        <div className="bg-white p-8 sm:p-10 rounded-3xl relative">
            
            {/* Close Button (Remove if App.tsx handles it, but kept here for robustness) */}
            <button 
                onClick={onCancel} 
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 'transition-transform' p-2 rounded-full bg-slate-50 hover:bg-slate-100 shadow-sm transition-transform hover:scale-105"
                title="Close Form"
            >
                <X size={20} />
            </button>
            
            {/* Title Section */}
            <div className="flex items-center gap-3 mb-6">
                 {/* Icon Theme: Indigo/Teal */}
                <div className={`p-3 rounded-xl shadow-lg shadow-indigo-300/50 ${isEditing ? 'bg-indigo-500' : 'bg-teal-600'}`}>
                     <UserPlus className="text-white" size={20} />
                </div>
                {/* Title Styling */}
                <h2 className="text-2xl font-bold text-slate-800 tracking-tight border-b-2 border-indigo-100 pb-1">
                    {isEditing ? 'Edit User Profile' : 'Register New User'}
                </h2>
            </div>

            {/* Form Layout */}
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
                
                {/* 1. Name */}
                <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Full Name <span className="text-red-500">*</span></label>
                    <input
                        required
                        type="text"
                        placeholder="John Doe"
                        // Premium Input Styling
                        className="w-full border border-slate-200 rounded-xl p-3 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all duration-200"
                        value={formData.name}
                        onChange={e => setFormData({ ...formData, name: e.target.value })}
                    />
                </div>

                {/* 2. Email */}
                <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Email Address <span className="text-red-500">*</span></label>
                    <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                        <input
                            required
                            type="email"
                            placeholder="user@example.com"
                            // Premium Input Styling with added padding for icon
                            className="w-full border border-slate-200 rounded-xl pl-9 pr-3 py-3 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all duration-200"
                            value={formData.email}
                            onChange={e => setFormData({ ...formData, email: e.target.value })}
                        />
                    </div>
                </div>

                {/* 3. Role Select (Full Width on Mobile, dedicated column on Desktop) */}
                <div className="md:col-span-1"> 
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Role / Permissions <span className="text-red-500">*</span></label>
                    <div className="relative">
                        <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                        <select
                            required
                            // Premium Select Styling
                            className="w-full border border-slate-200 rounded-xl pl-9 pr-3 py-3 text-sm font-medium text-slate-700 appearance-none focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all duration-200 cursor-pointer"
                            value={formData.role}
                            onChange={e => setFormData({ ...formData, role: e.target.value })}
                        >
                            <option value="" disabled>--- Select User Role ---</option>
                            <option value="Admin">🔑 Admin (Full Access)</option>
                            <option value="Manager">💼 Manager (Partial Access)</option>
                            <option value="User">👤 User (Read Only)</option>
                        </select>
                    </div>
                </div>
                
                {/* 4. Spacer for alignment (Optional, but useful if we wanted to add a date picker here) */}
                <div className="md:col-span-1 hidden md:block">
                    {/* Empty block to maintain 2-column grid layout */}
                </div>


                {/* 5. Submit Button (Full Width) */}
                <div className="md:col-span-2 pt-4">
                    <button
                        type="submit"
                        // Premium Button Styling (Indigo theme)
                        className={`w-full flex items-center justify-center gap-2 text-white font-bold py-3 px-4 rounded-xl shadow-lg transition-all duration-300 active:scale-[0.99] focus:ring-4 ${
                            isEditing 
                                ? 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-300/60 focus:ring-indigo-500/30' 
                                : 'bg-teal-600 hover:bg-teal-700 shadow-teal-300/60 focus:ring-teal-500/30'
                        }`}
                    >
                         <Save size={20} className="transform group-hover:scale-105 transition-transform" />
                        {isEditing ? 'Save User Changes' : 'Create User Account'}
                    </button>
                </div>
            </form>
        </div>
    );
};
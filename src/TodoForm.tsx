// src/TodoForm.tsx
import React, { useState, useEffect } from 'react';
// NOTE: Assuming Todo type is defined in './types'
import type { Todo } from './types';
import { X, Save, ClipboardList, Zap } from 'lucide-react';

interface TodoFormProps {
    onSubmit: (todo: Omit<Todo, 'id'>) => void;
    onUpdate: (id: string, todo: Omit<Todo, 'id'>) => void;
    editingTodo: Todo | null;
    onCancel: () => void;
}

// Helper function for priority styling
const getPriorityColor = (priority: 'low' | 'medium' | 'high') => {
    switch (priority) {
        case 'high': return 'bg-red-500 hover:bg-red-600 shadow-red-300/60 focus:ring-red-500/30';
        case 'medium': return 'bg-amber-500 hover:bg-amber-600 shadow-amber-300/60 focus:ring-amber-500/30';
        case 'low': 
        default: return 'bg-emerald-500 hover:bg-emerald-600 shadow-emerald-300/60 focus:ring-emerald-500/30';
    }
};

export const TodoForm: React.FC<TodoFormProps> = ({ onSubmit, onUpdate, editingTodo, onCancel }) => {
    // 1. State Management
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        completed: false,
        priority: 'medium' as 'low' | 'medium' | 'high'
    });

    // 2. Populate form if editing
    useEffect(() => {
        if (editingTodo) {
            setFormData({
                title: editingTodo.title,
                description: editingTodo.description,
                completed: editingTodo.completed,
                priority: editingTodo.priority
            });
        } else {
            // Reset state when form is used for adding new product
            setFormData({ title: '', description: '', completed: false, priority: 'medium' });
        }
    }, [editingTodo]);

    // 3. Form Submission Logic
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        
        // Basic Title Validation
        if (!formData.title.trim()) {
            alert("Title is required.");
            return;
        }

        const todoData = {
            title: formData.title.trim(),
            description: formData.description.trim(),
            completed: formData.completed,
            priority: formData.priority
        };

        if (editingTodo) {
            onUpdate(editingTodo.id, todoData);
        } else {
            onSubmit(todoData);
        }
    };

    // --- Premium UI Rendering ---
    const isEditing = !!editingTodo;
    // Determine submit button color based on priority if adding, or default if editing
    const submitColorClass = isEditing ? 'bg-indigo-500 hover:bg-indigo-600 shadow-indigo-300/60 focus:ring-indigo-500/30' : getPriorityColor(formData.priority);

    return (
        // *Premium Card Style (Similar to ProductForm)*
        <div className="bg-white p-8 sm:p-10 rounded-3xl relative">
            
            {/* Close Button - Assumed to be outside in App.tsx but placed here for standalone form capability if needed */}
            {/* If App.tsx handles the close button, remove this block */}
            <button 
                onClick={onCancel} 
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 'transition-transform'p-2 rounded-full bg-slate-50 hover:bg-slate-100 shadow-sm transition-transform hover:scale-105"
                title="Close Form"
            >
                <X size={20} />
            </button>
            
            {/* Title Section */}
            <div className="flex items-center gap-3 mb-6">
                 {/* Icon Theme: Indigo/Teal */}
                <div className={`p-3 rounded-xl shadow-lg shadow-indigo-300/50 ${isEditing ? 'bg-indigo-500' : 'bg-teal-600'}`}>
                     <ClipboardList className="text-white" size={20} />
                </div>
                {/* Title Styling */}
                <h2 className="text-2xl font-bold text-slate-800 tracking-tight border-b-2 border-indigo-100 pb-1">
                    {isEditing ? 'Edit Task Details' : 'Add New Todo Task'}
                </h2>
            </div>

            {/* Form Layout */}
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
                
                {/* 1. Title */}
                <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Task Title <span className="text-red-500">*</span></label>
                    <input
                        required
                        type="text"
                        placeholder="e.g., Finish UI Refactor"
                        // Premium Input Styling
                        className="w-full border border-slate-200 rounded-xl p-3 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all duration-200"
                        value={formData.title}
                        onChange={e => setFormData({ ...formData, title: e.target.value })}
                    />
                </div>

                {/* 2. Priority Select */}
                <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Priority</label>
                    <div className="relative">
                        <Zap className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                        <select
                            // Premium Select Styling
                            className="w-full border border-slate-200 rounded-xl pl-9 pr-3 py-3 text-sm font-medium text-slate-700 appearance-none focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all duration-200 cursor-pointer"
                            value={formData.priority}
                            onChange={e => setFormData({ ...formData, priority: e.target.value as 'low' | 'medium' | 'high' })}
                        >
                            <option value="high">🚨 High Priority</option>
                            <option value="medium">⚠️ Medium Priority</option>
                            <option value="low">✅ Low Priority</option>
                        </select>
                    </div>
                </div>

                {/* 3. Description (Full Width) */}
                <div className="md:col-span-2">
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Description (Optional)</label>
                    <textarea
                        // Premium Textarea Styling
                        className="w-full border border-slate-200 rounded-xl p-3 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all duration-200 resize-none"
                        rows={4}
                        placeholder="Add details about the task..."
                        value={formData.description}
                        onChange={e => setFormData({ ...formData, description: e.target.value })}
                    />
                </div>

                {/* 4. Completed Checkbox (Full Width) */}
                <div className="md:col-span-2 flex items-center pt-2">
                    <input
                        type="checkbox"
                        id="completed"
                        // Custom Checkbox Styling using Tailwind (requires custom focus-ring/border for true premium look, but this improves default)
                        className="h-5 w-5 rounded border-slate-300 text-teal-600 focus:ring-teal-500 shadow-sm cursor-pointer"
                        checked={formData.completed}
                        onChange={e => setFormData({ ...formData, completed: e.target.checked })}
                    />
                    <label htmlFor="completed" className="ml-3 text-base font-semibold text-slate-700 select-none">Mark as Completed</label>
                </div>

                {/* 5. Submit Button (Full Width) */}
                <div className="md:col-span-2 pt-4">
                    <button
                        type="submit"
                        // Premium Button Styling (Indigo for Edit, Priority color for Add)
                        className={`w-full flex items-center justify-center gap-2 text-white font-bold py-3 px-4 rounded-xl shadow-lg transition-all duration-300 active:scale-[0.99] focus:ring-4 ${submitColorClass}`}
                    >
                         <Save size={20} className="transform group-hover:scale-105 transition-transform" />
                        {isEditing ? 'Update Task' : `Add Task (${formData.priority.toUpperCase()})`}
                    </button>
                </div>
            </form>
        </div>
    );
};
// src/TodoDashboard.tsx
import React from 'react';
import { CheckCircle, Clock, AlertTriangle, ListTodo } from 'lucide-react';
import type { Todo } from './types';

interface TodoDashboardProps {
    todos: Todo[];
}

export const TodoDashboard: React.FC<TodoDashboardProps> = ({ todos }) => {
    // 1. Calculations
    const totalTodos = todos.length;
    const completedTodos = todos.filter(t => t.completed).length;
    const pendingTodos = totalTodos - completedTodos;
    const highPriorityTodos = todos.filter(t => t.priority === 'high' && !t.completed).length;
    
    // Calculate Completion Percentage for the first card
    const completionPercentage = totalTodos > 0 ? Math.round((completedTodos / totalTodos) * 100) : 0;
    
    // Helper function to render a percentage ring color

    // 2. Rendering Premium Cards
    return (
        // *CHANGE 1: Premium grid layout and shadow*
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">

            {/* CARD 1: Total/Overall Status (Using Indigo/Teal Primary) */}
            <div className="bg-white p-6 rounded-3xl shadow-lg shadow-indigo-100/70 border border-slate-100/70 transition-all duration-300 hover:shadow-xl hover:shadow-indigo-200/70">
                <div className="flex items-start justify-between">
                    {/* Icon Block */}
                    <div className="p-3 `bg-linear-to-br` from-indigo-500 to-teal-500 rounded-xl text-white shadow-md shadow-indigo-300/60">
                        <ListTodo size={24} />
                    </div>
                    {/* Completion Ring (Visual Element) */}
                    <div className="w-12 h-12 flex items-center justify-center rounded-full border-4 border-slate-100 relative" style={{ background: `conic-gradient(#34d399 ${completionPercentage}%, #f1f5f9 0%)` }}>
                        <div className="absolute w-10 h-10 bg-white rounded-full flex items-center justify-center text-xs font-bold text-slate-700">
                            {completionPercentage}%
                        </div>
                    </div>
                </div>
                <div className="mt-6">
                    <p className="text-slate-500 text-sm font-medium uppercase tracking-wider">Total Tasks</p>
                    <h3 className="text-3xl font-bold text-slate-800 mt-1">{totalTodos}</h3>
                </div>
            </div>

            {/* CARD 2: Completed Todos (Success Theme: Green/Teal) */}
            <div className="bg-white p-6 rounded-3xl shadow-lg shadow-teal-100/70 border border-slate-100/70 transition-all duration-300 hover:shadow-xl hover:shadow-teal-200/70">
                <div className="flex items-start gap-4">
                    {/* Icon Block */}
                    <div className="p-3 bg-teal-500 rounded-xl text-white shadow-md shadow-teal-300/60">
                        <CheckCircle size={24} />
                    </div>
                </div>
                 <div className="mt-6">
                    <p className="text-slate-500 text-sm font-medium uppercase tracking-wider">Completed Tasks</p>
                    <h3 className="text-3xl font-bold text-teal-600 mt-1">{completedTodos}</h3>
                </div>
            </div>

            {/* CARD 3: Pending Todos (Warning Theme: Indigo/Blue) */}
            <div className="bg-white p-6 rounded-3xl shadow-lg shadow-indigo-100/70 border border-slate-100/70 transition-all duration-300 hover:shadow-xl hover:shadow-indigo-200/70">
                 <div className="flex items-start gap-4">
                    {/* Icon Block */}
                    <div className="p-3 bg-indigo-500 rounded-xl text-white shadow-md shadow-indigo-300/60">
                        <Clock size={24} />
                    </div>
                </div>
                <div className="mt-6">
                    <p className="text-slate-500 text-sm font-medium uppercase tracking-wider">Pending Tasks</p>
                    <h3 className="text-3xl font-bold text-indigo-600 mt-1">{pendingTodos}</h3>
                </div>
            </div>

            {/* CARD 4: High Priority Pending (Alert Theme: Red/Amber) */}
            <div className="bg-white p-6 rounded-3xl shadow-lg shadow-red-100/70 border border-slate-100/70 transition-all duration-300 hover:shadow-xl hover:shadow-red-200/70">
                <div className="flex items-start gap-4">
                    {/* Icon Block */}
                    <div className="p-3 bg-red-500 rounded-xl text-white shadow-md shadow-red-300/60">
                        <AlertTriangle size={24} />
                    </div>
                </div>
                 <div className="mt-6">
                    <p className="text-slate-500 text-sm font-medium uppercase tracking-wider">Urgent Pending</p>
                    <h3 className="text-3xl font-bold text-red-600 mt-1">{highPriorityTodos}</h3>
                </div>
            </div>
            
        </div>
    );
};
// src/TodoApp.tsx
import { useState, useEffect, useMemo, useCallback } from 'react';
import type { Todo } from './types'; 
// NOTE: Assuming TodoDashboard and TodoForm are implemented and styled in their respective files
import { TodoDashboard } from './TodoDashboard'; 
import { TodoForm } from './TodoForm'; 
import { Trash2, Edit, Plus, CheckCircle, Circle, Search, Filter, ClipboardList, X } from 'lucide-react';
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc } from 'firebase/firestore';
// NOTE: Assuming firebase.ts exports the db instance
import { db } from './firebase';

// --- Helper Functions for Styling ---
const getPriorityBadgeClasses = (priority: 'low' | 'medium' | 'high') => {
    switch (priority) {
        case 'high': return 'bg-red-100 text-red-700 border border-red-200';
        case 'medium': return 'bg-amber-100 text-amber-700 border border-amber-200';
        case 'low': 
        default: return 'bg-emerald-100 text-emerald-700 border border-emerald-200';
    }
};

const getRowClass = (completed: boolean) => completed ? 'bg-slate-50 opacity-70' : 'hover:bg-indigo-50/50';

function TodoApp() {
    // 1. State Management
    const [todos, setTodos] = useState<Todo[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [filter, setFilter] = useState<'all' | 'pending' | 'completed'>('all');
    const [editingId, setEditingId] = useState<string | null>(null);
    const [isFormVisible, setIsFormVisible] = useState(false);

    // 2. Fetch from Firestore
    useEffect(() => {
        const fetchTodos = async () => {
            try {
                const querySnapshot = await getDocs(collection(db, 'todos'));
                const todosData = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Todo));
                setTodos(todosData);
            } catch (error) {
                console.error("Error fetching todos:", error);
            }
        };
        fetchTodos();
    }, []);

    // 3. Handlers
    const addTodo = useCallback(async (data: Omit<Todo, 'id'>) => {
        const docRef = await addDoc(collection(db, 'todos'), data);
        const newTodo: Todo = { ...data, id: docRef.id };
        setTodos(prev => [...prev, newTodo]);
        setIsFormVisible(false);
    }, []);

    const updateTodo = useCallback(async (id: string, data: Omit<Todo, 'id'>) => {
        await updateDoc(doc(db, 'todos', id), data);
        setTodos(prev => prev.map(t => t.id === id ? { ...data, id } : t));
        setEditingId(null);
        setIsFormVisible(false);
    }, []);

    const deleteTodo = useCallback(async (id: string) => {
        if (!confirm('Are you sure you want to delete this todo?')) return;
        try {
            await deleteDoc(doc(db, 'todos', id));
            setTodos(prev => prev.filter(t => t.id !== id));
        } catch (error) {
            console.error("Error deleting todo:", error);
        }
    }, []);

    const toggleComplete = useCallback(async (id: string) => {
        const todo = todos.find(t => t.id === id);
        if (todo) {
            const updatedCompletedStatus = !todo.completed;
            await updateDoc(doc(db, 'todos', id), { completed: updatedCompletedStatus });
            setTodos(prev => prev.map(t => t.id === id ? { ...t, completed: updatedCompletedStatus } : t));
        }
    }, [todos]);

    const startEditing = useCallback((todo: Todo) => {
        setEditingId(todo.id);
        setIsFormVisible(true);
    }, []);
    
    const handleCloseForm = useCallback(() => {
        setIsFormVisible(false);
        setEditingId(null);
    }, []);

    // 4. Filtering and Sorting Logic
    const filteredTodos = useMemo(() => {
        return todos
            .filter(t => t.title.toLowerCase().includes(searchTerm.toLowerCase()) || t.description.toLowerCase().includes(searchTerm.toLowerCase()))
            .filter(t => {
                if (filter === 'pending') return !t.completed;
                if (filter === 'completed') return t.completed;
                return true;
            })
            // Sort by priority: high > medium > low, then by completion status (pending first)
            .sort((a, b) => {
                const priorityOrder = { high: 3, medium: 2, low: 1 };
                // Sort by Completion (Incomplete first)
                if (a.completed !== b.completed) {
                    return a.completed ? 1 : -1;
                }
                // Then sort by Priority
                return priorityOrder[b.priority] - priorityOrder[a.priority];
            });
    }, [todos, searchTerm, filter]);

    const editingTodo = todos.find(t => t.id === editingId) || null;

    return (
        // *CHANGE 1: Updated background color and structure*
        <div className="min-h-screen bg-indigo-50 text-slate-900 font-sans relative">
            
            {/* Premium Header Decoration */}
            <div className="h-2 bg-linear-to-r from-teal-600 via-indigo-600 to-purple-600 shadow-lg" />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
                
                {/* Header Section */}
                <header className="flex items-center gap-4 mb-10 border-b-2 border-indigo-200 pb-4">
                    <div className="p-3 bg-teal-600 rounded-xl shadow-xl shadow-teal-300">
                        <ClipboardList className="text-white" size={28} />
                    </div>
                    {/* *CHANGE 2: Premium Title* */}
                    <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">
                        Task 
                        <span className="text-teal-600 ml-1">Management Hub</span>
                    </h1>
                </header>

                {/* Dashboard (Assuming TodoDashboard is styled separately) */}
                <TodoDashboard todos={todos} />

                {/* Controls Bar */}
                <div className="flex flex-col md:flex-row justify-between items-center mb-8 p-4 bg-white rounded-2xl shadow-xl shadow-slate-100/50 border border-slate-100 gap-4">

                    {/* Search Input */}
                    <div className="relative flex-1 w-full md:w-auto min-w-80 group">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors" size={18} />
                        <input
                            type="text"
                            placeholder="Search by title or description..."
                            // Premium Input Styling
                            className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/30 transition-all outline-none text-sm text-slate-700 placeholder:text-slate-400"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>

                    {/* Filter & Add Button Group */}
                    <div className="flex gap-4 w-full md:w-auto">
                        {/* Filter Select */}
                        <div className="relative group">
                            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={18} />
                            <select
                                // Premium Select Styling
                                className="pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/30 transition-all outline-none text-sm font-semibold text-slate-700 appearance-none cursor-pointer"
                                value={filter}
                                onChange={(e) => setFilter(e.target.value as 'all' | 'pending' | 'completed')}
                            >
                                <option value="all">All Tasks</option>
                                <option value="pending">Pending</option>
                                <option value="completed">Completed</option>
                            </select>
                        </div>

                        {/* Add Button */}
                        <button
                            onClick={() => { setEditingId(null); setIsFormVisible(true); }}
                            // *CHANGE 3: Premium Indigo Button*
                            className="group flex items-center justify-center gap-2 bg-indigo-600 text-white px-6 py-3 rounded-xl font-semibold transition-all duration-300 hover:bg-indigo-700 hover:shadow-xl hover:shadow-indigo-400/50 active:scale-[0.98] focus:ring-4 focus:ring-indigo-500/30 w-full md:w-auto"
                        >
                            <Plus size={20} className="group-hover:rotate-90 transition-transform" /> 
                            New Task
                        </button>
                    </div>
                </div>

                {/* Todos Table */}
                {/* *CHANGE 4: Premium Table Container with Teal Shadow* */}
                <div className="bg-white `rounded-3xl` shadow-xl shadow-teal-300/50 border border-slate-100 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50/70 border-b border-slate-100/70">
                                    <th className="px-6 py-4 text-[13px] font-bold text-slate-400 uppercase tracking-wider w-[5%]"></th> {/* Status Icon */}
                                    <th className="px-6 py-4 text-[13px] font-bold text-slate-400 uppercase tracking-wider w-[20%]">Title</th>
                                    <th className="px-6 py-4 text-[13px] font-bold text-slate-400 uppercase tracking-wider w-[40%]">Description</th>
                                    <th className="px-6 py-4 text-[13px] font-bold text-slate-400 uppercase tracking-wider w-[15%]">Priority</th>
                                    <th className="px-6 py-4 text-[13px] font-bold text-slate-400 uppercase tracking-wider w-[20%] text-center">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {filteredTodos.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="py-20 text-center">
                                            <div className="flex flex-col items-center opacity-40">
                                                <ClipboardList size={64} className="mb-4 text-slate-300" />
                                                <p className="text-xl font-medium text-slate-500">No tasks match your filter.</p>
                                                <p className="text-sm text-slate-400">Try checking 'All Tasks' or adding a new one.</p>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    filteredTodos.map((todo) => (
                                        // *CHANGE 5: Dynamic Row Styling*
                                        <tr key={todo.id} className={`${getRowClass(todo.completed)} transition-all duration-200 cursor-default group`}>
                                            <td className="pl-6 py-4">
                                                {/* Toggle Button */}
                                                <button
                                                    onClick={() => toggleComplete(todo.id)}
                                                    className="p-1 rounded-full transition-all duration-200 transform hover:scale-110"
                                                    title={todo.completed ? 'Mark as Pending' : 'Mark as Completed'}
                                                >
                                                    {todo.completed 
                                                        ? <CheckCircle size={22} className="text-teal-600 shadow-sm" /> 
                                                        : <Circle size={22} className="text-slate-300 hover:text-indigo-400" />
                                                    }
                                                </button>
                                            </td>
                                            <td className={`px-6 py-5 font-semibold ${todo.completed ? 'text-slate-500 line-through' : 'text-slate-800'}`}>
                                                {todo.title}
                                            </td>
                                            <td className="px-6 py-5 text-sm text-slate-600">
                                                <p className={`${todo.completed ? 'line-through text-slate-400' : 'text-slate-600'} line-clamp-2`}>
                                                    {todo.description || 'No description provided.'}
                                                </p>
                                            </td>
                                            <td className="px-6 py-5">
                                                {/* *CHANGE 6: Premium Priority Badge* */}
                                                <span className={`px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wide shadow-sm ${getPriorityBadgeClasses(todo.priority)}`}>
                                                    {todo.priority.toUpperCase()}
                                                </span>
                                            </td>
                                            <td className="px-6 py-5">
                                                <div className="flex justify-center gap-2 opacity-50 group-hover:opacity-100 transition-opacity">
                                                    <button
                                                        onClick={() => startEditing(todo)}
                                                        className="p-3 text-slate-500 hover:text-indigo-700 hover:bg-indigo-100 rounded-xl transition-all duration-200 transform hover:scale-105"
                                                        title="Edit Task"
                                                    >
                                                        <Edit size={18} />
                                                    </button>
                                                    <button
                                                        onClick={() => deleteTodo(todo.id)}
                                                        className="p-3 text-slate-500 hover:text-red-700 hover:bg-red-100 rounded-xl transition-all duration-200 transform hover:scale-105"
                                                        title="Delete Task"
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

            {/* Form Modal (Overlay Style) */}
            {isFormVisible && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
                    <div className="bg-white rounded-3xl shadow-2xl shadow-slate-900/20 w-full max-w-xl overflow-hidden animate-in zoom-in-95 duration-300 border-t-8 border-teal-500">
                        <div className="flex justify-end p-4">
                            {/* Close Button handled by the Modal container */}
                            <button onClick={handleCloseForm} className="text-slate-400 hover:text-slate-600 transition-colors p-2 rounded-full bg-slate-50 hover:bg-slate-100">
                                <X size={20} />
                            </button>
                        </div>
                        {/* TodoForm component (already premium styled) */}
                        <TodoForm
                            onSubmit={addTodo}
                            onUpdate={updateTodo}
                            editingTodo={editingTodo}
                            onCancel={handleCloseForm} // Pass the close handler
                        />
                    </div>
                </div>
            )}
        </div>
    );
}

export default TodoApp;
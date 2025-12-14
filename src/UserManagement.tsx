// src/UserManagement.tsx
import { useState, useEffect, useMemo, useCallback } from 'react';
import type { User } from './types'; // CHECK IMPORT PATH
import { UserForm } from './UserForm'; // CHECK IMPORT PATH
import { Trash2, Edit, Plus, User as UserIcon, X, Search, Briefcase } from 'lucide-react';
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc } from 'firebase/firestore';
// NOTE: Assuming firebase.ts exports the db instance
import { db } from './firebase'; 

// --- Helper Functions for Role Styling ---

const getRoleBadgeClasses = (role: string) => {
    switch (role) {
        case 'Admin':
            return 'bg-red-100 text-red-600 border border-red-200';
        case 'Manager':
            return 'bg-indigo-100 text-indigo-600 border border-indigo-200';
        case 'User':
        default:
            return 'bg-teal-100 text-teal-600 border border-teal-200';
    }
};

function UserManagement() {
    // 1. State Management
    const [users, setUsers] = useState<User[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [editingId, setEditingId] = useState<string | null>(null);
    const [isFormVisible, setIsFormVisible] = useState(false);

    // 2. Fetch from Firestore (useEffect)
    useEffect(() => {
        const fetchUsers = async () => {
            try {
                const querySnapshot = await getDocs(collection(db, 'users'));
                const usersData = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as User));
                setUsers(usersData);
            } catch (error) {
                console.error("Error fetching users:", error);
            }
        };
        fetchUsers();
    }, []);

    // 3. Handlers (using useCallback for optimization)
    const addUser = useCallback(async (data: Omit<User, 'id'>) => {
        const docRef = await addDoc(collection(db, 'users'), data);
        const newUser: User = { ...data, id: docRef.id };
        setUsers(prev => [...prev, newUser]);
        setIsFormVisible(false);
    }, []);

    const updateUser = useCallback(async (id: string, data: Omit<User, 'id'>) => {
        await updateDoc(doc(db, 'users', id), data);
        setUsers(prev => prev.map(u => u.id === id ? { ...data, id } : u));
        setEditingId(null);
        setIsFormVisible(false);
    }, []);

    const deleteUser = useCallback(async (id: string) => {
        if (!confirm('Are you sure you want to delete this user?')) return;
        try {
            await deleteDoc(doc(db, 'users', id));
            setUsers(prev => prev.filter(u => u.id !== id));
        } catch (error) {
            console.error("Error deleting user:", error);
        }
    }, []);

    const startEditing = useCallback((user: User) => {
        setEditingId(user.id);
        setIsFormVisible(true);
    }, []);
    
    const handleCloseForm = useCallback(() => {
        setIsFormVisible(false);
        setEditingId(null);
    }, []);

    // 4. Filtering Logic (useMemo)
    const filteredUsers = useMemo(() => {
        return users
            .filter(u => 
                u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                u.role.toLowerCase().includes(searchTerm.toLowerCase())
            );
    }, [users, searchTerm]);

    const editingUser = users.find(u => u.id === editingId) || null;

    return (
        // *CHANGE 1: Updated background color to light teal tone and structure for max width*
        <div className="min-h-screen bg-teal-50 text-slate-900 font-sans relative">
            
            {/* Premium Header Decoration */}
            <div className="h-2 `bg-linear-to-r` from-teal-600 via-indigo-600 to-purple-600 shadow-lg" />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
                
                {/* Header Section */}
                <header className="flex items-center gap-4 mb-10 border-b-2 border-indigo-100 pb-4">
                    <div className="p-3 bg-indigo-600 rounded-xl shadow-xl shadow-indigo-300">
                        <UserIcon className="text-white" size={28} />
                    </div>
                    {/* *CHANGE 2: Premium Title* */}
                    <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">
                        User 
                        <span className="text-indigo-600 ml-1">Access Control</span>
                    </h1>
                </header>

                {/* Controls Bar */}
                <div className="flex flex-col md:flex-row justify-between items-center mb-8 p-4 bg-white rounded-2xl shadow-xl shadow-slate-100/50 border border-slate-100 gap-4">

                    {/* Search Input */}
                    <div className="relative flex-1 w-full md:w-auto min-w-80 group">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors" size={18} />
                        <input
                            type="text"
                            placeholder="Search by name, email, or role..."
                            // Premium Input Styling
                            className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/30 transition-all outline-none text-sm text-slate-700 placeholder:text-slate-400"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>

                    {/* Add Button */}
                    <button
                        onClick={() => { setEditingId(null); setIsFormVisible(true); }}
                        // *CHANGE 3: Premium Teal Button*
                        className="group flex items-center justify-center gap-2 bg-teal-600 text-white px-6 py-3 rounded-xl font-semibold transition-all duration-300 hover:bg-teal-700 hover:shadow-xl hover:shadow-teal-400/50 active:scale-[0.98] focus:ring-4 focus:ring-teal-500/30 w-full md:w-auto"
                    >
                        <Plus size={20} className="group-hover:rotate-12 transition-transform" /> 
                        Add New User
                    </button>
                </div>

                {/* Users Table */}
                {/* *CHANGE 4: Premium Table Container with Light Blue Shadow* */}
                <div className="bg-white `rounded-3xl` shadow-xl shadow-indigo-300/50 border border-slate-100 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50/70 border-b border-slate-100/70">
                                    <th className="px-6 py-4 text-[13px] font-bold text-slate-400 uppercase tracking-wider w-1/4">Name</th>
                                    <th className="px-6 py-4 text-[13px] font-bold text-slate-400 uppercase tracking-wider w-1/4">Email</th>
                                    <th className="px-6 py-4 text-[13px] font-bold text-slate-400 uppercase tracking-wider w-1/4">Role</th>
                                    <th className="px-6 py-4 text-[13px] font-bold text-slate-400 uppercase tracking-wider w-1/4 text-center">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {filteredUsers.length === 0 ? (
                                    <tr>
                                        <td colSpan={4} className="py-20 text-center">
                                            <div className="flex flex-col items-center opacity-40">
                                                <UserIcon size={64} className="mb-4 text-slate-300" />
                                                <p className="text-xl font-medium text-slate-500">No users found</p>
                                                <p className="text-sm text-slate-400">Try adjusting your search query.</p>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    filteredUsers.map((user) => (
                                        // *CHANGE 5: Table Row Hover Effect*
                                        <tr key={user.id} className="group hover:bg-indigo-50/50 transition-all duration-200 cursor-default">
                                            <td className="px-6 py-5">
                                                <div className="flex items-center gap-3">
                                                    {/* User Avatar Placeholder */}
                                                    <div className="w-8 h-8 flex items-center justify-center rounded-full bg-slate-200 text-slate-600 font-bold text-xs `shrink-0`shadow-inner">
                                                        {user.name[0]?.toUpperCase() || 'U'}
                                                    </div>
                                                    <span className="font-semibold text-slate-800">{user.name}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-5 text-sm text-slate-600">{user.email}</td>
                                            <td className="px-6 py-5">
                                                {/* *CHANGE 6: Premium Role Badge* */}
                                                <span className={`px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wide shadow-sm ${getRoleBadgeClasses(user.role)}`}>
                                                    <Briefcase size={12} className="inline-block mr-1 `-translate-y-px`" />
                                                    {user.role}
                                                </span>
                                            </td>
                                            <td className="px-6 py-5">
                                                <div className="flex justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <button
                                                        onClick={() => startEditing(user)}
                                                        className="p-3 text-slate-500 hover:text-indigo-700 hover:bg-indigo-100 rounded-xl transition-all duration-200 transform hover:scale-105"
                                                        title="Edit User"
                                                    >
                                                        <Edit size={18} />
                                                    </button>
                                                    <button
                                                        onClick={() => deleteUser(user.id)}
                                                        className="p-3 text-slate-500 hover:text-red-700 hover:bg-red-100 rounded-xl transition-all duration-200 transform hover:scale-105"
                                                        title="Delete User"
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
                    <div className="bg-white rounded-3xl shadow-2xl shadow-slate-900/20 w-full max-w-xl overflow-hidden animate-in zoom-in-95 duration-300 border-t-8 border-indigo-500">
                        <div className="flex justify-end p-4">
                            {/* Close Button handled by the Modal container */}
                            <button onClick={handleCloseForm} className="text-slate-400 hover:text-slate-600 transition-colors p-2 rounded-full bg-slate-50 hover:bg-slate-100">
                                <X size={20} />
                            </button>
                        </div>
                        {/* UserForm component (already premium styled) */}
                        <UserForm
                            onSubmit={addUser}
                            onUpdate={updateUser}
                            editingUser={editingUser}
                            onCancel={handleCloseForm} // Pass the close handler
                        />
                    </div>
                </div>
            )}
        </div>
    );
}

export default UserManagement;
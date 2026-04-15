import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Shield, UserCog, Users as UsersIcon, Mail } from 'lucide-react';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import api from '../api/axios';

const Users = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);

    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',
        role: 'employee',
    });

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            const response = await api.get('/api/users');
            setUsers(response.data);
        } catch (error) {
            console.error('Error fetching users:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (selectedUser) {
                const updateData = { ...formData };
                if (!updateData.password) delete updateData.password;
                await api.put(`/api/users/${selectedUser.id}`, updateData);
            } else {
                await api.post('/api/users', formData);
            }
            fetchUsers();
            closeModal();
        } catch (error) {
            console.error('Error saving user:', error);
            alert(error.response?.data?.detail || 'Failed to save user');
        }
    };

    const handleDelete = async () => {
        try {
            await api.delete(`/api/users/${selectedUser.id}`);
            fetchUsers();
            setSelectedUser(null);
        } catch (error) {
            console.error('Error deleting user:', error);
            alert('Failed to delete user');
        }
    };

    const openModal = (user = null) => {
        if (user) {
            setSelectedUser(user);
            setFormData({
                username: user.username,
                email: user.email,
                password: '',
                role: user.role,
            });
        } else {
            setSelectedUser(null);
            setFormData({
                username: '',
                email: '',
                password: '',
                role: 'employee',
            });
        }
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setSelectedUser(null);
    };

    const getRoleBadge = (role) => {
        const badges = {
            admin: <span className="badge-glass text-red-400 flex items-center gap-1"><Shield className="w-3 h-3" />Admin</span>,
            hr: <span className="badge-glass text-blue-400 flex items-center gap-1"><UserCog className="w-3 h-3" />HR</span>,
            employee: <span className="badge-glass text-green-400 flex items-center gap-1"><UsersIcon className="w-3 h-3" />Employee</span>,
        };
        return badges[role] || <span className="badge-glass text-gray-400">{role}</span>;
    };

    const getRoleGradient = (role) => {
        const gradients = {
            admin: 'from-red-500 to-pink-600',
            hr: 'from-blue-500 to-cyan-600',
            employee: 'from-green-500 to-emerald-600',
        };
        return gradients[role] || 'from-gray-500 to-gray-600';
    };

    return (
        <div className="min-h-screen">
            <Navbar />

            <div className="flex">
                <Sidebar />

                <main className="flex-1 p-8">
                    <div className="max-w-7xl mx-auto">
                        {/* Header */}
                        <div className="mb-8 animate-slide-down">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h2 className="text-4xl font-bold text-gradient-primary mb-2">
                                        User Management
                                    </h2>
                                    <p className="text-gray-300">Manage system users and roles</p>
                                </div>
                                <button
                                    onClick={() => openModal()}
                                    className="btn-glass-primary flex items-center gap-2"
                                >
                                    <Plus className="w-5 h-5" />
                                    Add User
                                </button>
                            </div>
                        </div>

                        {/* Users Grid */}
                        {loading ? (
                            <div className="flex items-center justify-center h-64">
                                <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-purple-500"></div>
                            </div>
                        ) : users.length === 0 ? (
                            <div className="card-glass text-center py-16">
                                <div className="text-6xl mb-4">👥</div>
                                <h3 className="text-2xl font-bold text-white mb-2">No Users Found</h3>
                                <p className="text-gray-400 mb-6">Start by adding your first user</p>
                                <button onClick={() => openModal()} className="btn-glass-primary">
                                    <Plus className="w-5 h-5 inline mr-2" />
                                    Add User
                                </button>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {users.map((user, index) => (
                                    <div
                                        key={user.id}
                                        className="card-glass animate-scale-in"
                                        style={{ animationDelay: `${index * 0.1}s` }}
                                    >
                                        {/* User Header */}
                                        <div className="flex items-start gap-4 mb-4">
                                            <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${getRoleGradient(user.role)} flex items-center justify-center text-white font-bold text-2xl ring-4 ring-white/20`}>
                                                {user.username.charAt(0).toUpperCase()}
                                            </div>
                                            <div className="flex-1">
                                                <h3 className="text-xl font-bold text-white mb-1">
                                                    {user.username}
                                                </h3>
                                                <div className="mb-2">
                                                    {getRoleBadge(user.role)}
                                                </div>
                                            </div>
                                        </div>

                                        {/* Email */}
                                        <div className="glass-subtle p-3 rounded-xl mb-4">
                                            <div className="flex items-center gap-2 text-gray-300">
                                                <Mail className="w-4 h-4" />
                                                <p className="text-sm truncate">{user.email}</p>
                                            </div>
                                        </div>

                                        {/* User ID */}
                                        <div className="glass-subtle p-3 rounded-xl mb-4">
                                            <p className="text-xs text-gray-400 mb-1">User ID</p>
                                            <p className="text-lg font-bold text-gradient-primary">
                                                #{user.id}
                                            </p>
                                        </div>

                                        {/* Action Buttons */}
                                        <div className="flex items-center gap-2">
                                            <button
                                                onClick={() => openModal(user)}
                                                className="flex-1 glass px-3 py-2 rounded-xl text-white hover:bg-blue-500/20 transition-all duration-300 flex items-center justify-center gap-2 group"
                                                style={{ boxShadow: '0 0 15px rgba(59, 130, 246, 0.3)' }}
                                            >
                                                <Edit2 className="w-4 h-4 group-hover:scale-110 transition-transform" />
                                                <span className="text-sm font-medium">Edit</span>
                                            </button>

                                            <button
                                                onClick={() => {
                                                    setSelectedUser(user);
                                                    setIsDeleteDialogOpen(true);
                                                }}
                                                className="glass p-2 rounded-xl text-red-400 hover:bg-red-500/20 transition-all duration-300"
                                                title="Delete"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </main>
            </div>

            {/* Add/Edit Modal */}
            <Modal
                isOpen={isModalOpen}
                onClose={closeModal}
                title={selectedUser ? 'Edit User' : 'Add New User'}
            >
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-semibold text-gray-300 mb-2">Username</label>
                        <input
                            type="text"
                            value={formData.username}
                            onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                            className="input-glass"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-gray-300 mb-2">Email</label>
                        <input
                            type="email"
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            className="input-glass"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-gray-300 mb-2">
                            Password {selectedUser && '(leave blank to keep current)'}
                        </label>
                        <input
                            type="password"
                            value={formData.password}
                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                            className="input-glass"
                            required={!selectedUser}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-gray-300 mb-2">Role</label>
                        <select
                            value={formData.role}
                            onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                            className="input-glass"
                            required
                        >
                            <option value="employee">Employee</option>
                            <option value="hr">HR</option>
                            <option value="admin">Admin</option>
                        </select>
                    </div>

                    <div className="flex gap-3 pt-4">
                        <button
                            type="button"
                            onClick={closeModal}
                            className="flex-1 glass px-4 py-3 rounded-xl text-white hover:bg-gray-500/20 transition-all"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="flex-1 btn-glass-primary"
                        >
                            {selectedUser ? 'Update' : 'Create'}
                        </button>
                    </div>
                </form>
            </Modal>

            {/* Delete Confirmation */}
            <ConfirmDialog
                isOpen={isDeleteDialogOpen}
                onClose={() => setIsDeleteDialogOpen(false)}
                onConfirm={handleDelete}
                title="Delete User"
                message={`Are you sure you want to delete ${selectedUser?.username}? This action cannot be undone.`}
                confirmText="Delete"
                type="danger"
            />
        </div>
    );
};

export default Users;

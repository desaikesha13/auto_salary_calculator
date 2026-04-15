import { useState, useEffect } from 'react';
import { Plus, Search, Edit2, Trash2, LogIn, LogOut, CheckCircle, Briefcase, Calendar } from 'lucide-react';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import api from '../api/axios';

const Employees = () => {
    const [employees, setEmployees] = useState([]);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [selectedEmployee, setSelectedEmployee] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [attendanceStatus, setAttendanceStatus] = useState({});

    const [formData, setFormData] = useState({
        user_id: '',
        full_name: '',
        department: '',
        hourly_rate: '',
        join_date: new Date().toISOString().split('T')[0],
    });

    useEffect(() => {
        fetchEmployees();
        fetchUsers();
        fetchTodayAttendance();
    }, []);

    const fetchEmployees = async () => {
        try {
            const response = await api.get('/api/employees');
            setEmployees(response.data);
        } catch (error) {
            console.error('Error fetching employees:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchUsers = async () => {
        try {
            const response = await api.get('/api/users');
            setUsers(response.data.filter(u => u.role === 'employee' && !employees.some(e => e.user_id === u.id)));
        } catch (error) {
            console.error('Error fetching users:', error);
        }
    };

    const fetchTodayAttendance = async () => {
        try {
            const response = await api.get('/api/attendance/today');
            const statusMap = {};
            response.data.forEach(att => {
                statusMap[att.employee_id] = {
                    checkedIn: !!att.check_in_time,
                    checkedOut: !!att.check_out_time
                };
            });
            setAttendanceStatus(statusMap);
        } catch (error) {
            console.error('Error fetching attendance:', error);
        }
    };

    const handleCheckIn = async (employeeId) => {
        try {
            await api.post(`/api/attendance/mark/${employeeId}?action=check-in`);
            fetchTodayAttendance();
        } catch (error) {
            alert(error.response?.data?.detail || 'Failed to check in');
        }
    };

    const handleCheckOut = async (employeeId) => {
        try {
            await api.post(`/api/attendance/mark/${employeeId}?action=check-out`);
            fetchTodayAttendance();
        } catch (error) {
            alert(error.response?.data?.detail || 'Failed to check out');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (selectedEmployee) {
                await api.put(`/api/employees/${selectedEmployee.id}`, formData);
            } else {
                await api.post('/api/employees', formData);
            }
            fetchEmployees();
            fetchUsers();
            closeModal();
        } catch (error) {
            console.error('Error saving employee:', error);
            alert(error.response?.data?.detail || 'Failed to save employee');
        }
    };

    const handleDelete = async () => {
        try {
            await api.delete(`/api/employees/${selectedEmployee.id}`);
            fetchEmployees();
            fetchUsers();
            setSelectedEmployee(null);
        } catch (error) {
            console.error('Error deleting employee:', error);
            alert('Failed to delete employee');
        }
    };

    const openModal = (employee = null) => {
        if (employee) {
            setSelectedEmployee(employee);
            setFormData({
                user_id: employee.user_id,
                full_name: employee.full_name,
                department: employee.department,
                hourly_rate: employee.hourly_rate,
                join_date: employee.join_date,
            });
        } else {
            setSelectedEmployee(null);
            setFormData({
                user_id: '',
                full_name: '',
                department: '',
                hourly_rate: '',
                join_date: new Date().toISOString().split('T')[0],
            });
        }
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setSelectedEmployee(null);
    };

    const filteredEmployees = employees.filter(emp =>
        emp.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        emp.department.toLowerCase().includes(searchTerm.toLowerCase())
    );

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
                                        Employee Management
                                    </h2>
                                    <p className="text-gray-300">Manage your workforce with style</p>
                                </div>
                                <button
                                    onClick={() => openModal()}
                                    className="btn-glass-primary flex items-center gap-2"
                                >
                                    <Plus className="w-5 h-5" />
                                    Add Employee
                                </button>
                            </div>
                        </div>

                        {/* Search */}
                        <div className="mb-8 animate-fade-in">
                            <div className="relative">
                                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                                <input
                                    type="text"
                                    placeholder="Search by name or department..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="input-glass pl-12 w-full"
                                />
                            </div>
                        </div>

                        {/* Employee Cards Grid */}
                        {loading ? (
                            <div className="flex items-center justify-center h-64">
                                <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-purple-500"></div>
                            </div>
                        ) : filteredEmployees.length === 0 ? (
                            <div className="card-glass text-center py-16">
                                <div className="text-6xl mb-4">👥</div>
                                <h3 className="text-2xl font-bold text-white mb-2">No Employees Found</h3>
                                <p className="text-gray-400 mb-6">Start by adding your first employee</p>
                                <button onClick={() => openModal()} className="btn-glass-primary">
                                    <Plus className="w-5 h-5 inline mr-2" />
                                    Add Employee
                                </button>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {filteredEmployees.map((employee, index) => (
                                    <div
                                        key={employee.id}
                                        className="card-glass animate-scale-in"
                                        style={{ animationDelay: `${index * 0.1}s` }}
                                    >
                                        {/* Employee Header */}
                                        <div className="flex items-start gap-4 mb-4">
                                            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold text-2xl ring-4 ring-white/20">
                                                {employee.full_name.charAt(0)}
                                            </div>
                                            <div className="flex-1">
                                                <h3 className="text-xl font-bold text-white mb-1">
                                                    {employee.full_name}
                                                </h3>
                                                <div className="flex items-center gap-2 mb-2">
                                                    <span className="badge-glass text-purple-300">
                                                        <Briefcase className="w-3 h-3" />
                                                        {employee.department}
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-2 text-sm text-gray-400">
                                                    <Calendar className="w-4 h-4" />
                                                    Joined {employee.join_date}
                                                </div>
                                            </div>
                                        </div>

                                        {/* Hourly Rate */}
                                        <div className="glass-subtle p-3 rounded-xl mb-4">
                                            <p className="text-xs text-gray-400 mb-1">Hourly Rate</p>
                                            <p className="text-2xl font-bold text-gradient-success">
                                                ₹{employee.hourly_rate}/hr
                                            </p>
                                        </div>

                                        {/* Action Buttons */}
                                        <div className="flex items-center gap-2">
                                            {/* Check-In/Out Button */}
                                            {!attendanceStatus[employee.id]?.checkedIn ? (
                                                <button
                                                    onClick={() => handleCheckIn(employee.id)}
                                                    className="flex-1 glass px-3 py-2 rounded-xl text-white hover:bg-green-500/20 transition-all duration-300 flex items-center justify-center gap-2 group"
                                                    style={{ boxShadow: '0 0 15px rgba(16, 185, 129, 0.3)' }}
                                                >
                                                    <LogIn className="w-4 h-4 group-hover:scale-110 transition-transform" />
                                                    <span className="text-sm font-medium">Check In</span>
                                                </button>
                                            ) : !attendanceStatus[employee.id]?.checkedOut ? (
                                                <button
                                                    onClick={() => handleCheckOut(employee.id)}
                                                    className="flex-1 glass px-3 py-2 rounded-xl text-white hover:bg-red-500/20 transition-all duration-300 flex items-center justify-center gap-2 group"
                                                    style={{ boxShadow: '0 0 15px rgba(239, 68, 68, 0.3)' }}
                                                >
                                                    <LogOut className="w-4 h-4 group-hover:scale-110 transition-transform" />
                                                    <span className="text-sm font-medium">Check Out</span>
                                                </button>
                                            ) : (
                                                <div className="flex-1 glass-subtle px-3 py-2 rounded-xl text-green-400 flex items-center justify-center gap-2">
                                                    <CheckCircle className="w-4 h-4" />
                                                    <span className="text-sm font-medium">Completed</span>
                                                </div>
                                            )}

                                            {/* Edit Button */}
                                            <button
                                                onClick={() => openModal(employee)}
                                                className="glass p-2 rounded-xl text-blue-400 hover:bg-blue-500/20 transition-all duration-300"
                                                title="Edit"
                                            >
                                                <Edit2 className="w-4 h-4" />
                                            </button>

                                            {/* Delete Button */}
                                            <button
                                                onClick={() => {
                                                    setSelectedEmployee(employee);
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
                title={selectedEmployee ? 'Edit Employee' : 'Add New Employee'}
            >
                <form onSubmit={handleSubmit} className="space-y-4">
                    {!selectedEmployee && (
                        <div>
                            <label className="block text-sm font-semibold text-gray-300 mb-2">User</label>
                            <select
                                value={formData.user_id}
                                onChange={(e) => setFormData({ ...formData, user_id: e.target.value })}
                                className="input-glass"
                                required
                            >
                                <option value="">Select a user</option>
                                {users.map(user => (
                                    <option key={user.id} value={user.id}>{user.username} ({user.email})</option>
                                ))}
                            </select>
                        </div>
                    )}

                    <div>
                        <label className="block text-sm font-semibold text-gray-300 mb-2">Full Name</label>
                        <input
                            type="text"
                            value={formData.full_name}
                            onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                            className="input-glass"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-gray-300 mb-2">Department</label>
                        <input
                            type="text"
                            value={formData.department}
                            onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                            className="input-glass"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-gray-300 mb-2">Hourly Rate (₹)</label>
                        <input
                            type="number"
                            step="0.01"
                            value={formData.hourly_rate}
                            onChange={(e) => setFormData({ ...formData, hourly_rate: e.target.value })}
                            className="input-glass"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-gray-300 mb-2">Join Date</label>
                        <input
                            type="date"
                            value={formData.join_date}
                            onChange={(e) => setFormData({ ...formData, join_date: e.target.value })}
                            className="input-glass"
                            required
                        />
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
                            {selectedEmployee ? 'Update' : 'Create'}
                        </button>
                    </div>
                </form>
            </Modal>

            {/* Delete Confirmation */}
            <ConfirmDialog
                isOpen={isDeleteDialogOpen}
                onClose={() => setIsDeleteDialogOpen(false)}
                onConfirm={handleDelete}
                title="Delete Employee"
                message={`Are you sure you want to delete ${selectedEmployee?.full_name}? This action cannot be undone.`}
                confirmText="Delete"
                type="danger"
            />
        </div>
    );
};

export default Employees;

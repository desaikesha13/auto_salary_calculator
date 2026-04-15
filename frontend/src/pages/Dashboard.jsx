import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, DollarSign, Calendar, TrendingUp, Clock, UserCheck, Activity, CheckCircle2 } from 'lucide-react';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import api from '../api/axios';

const Dashboard = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        fetchDashboardStats();
    }, []);

    const fetchDashboardStats = async () => {
        try {
            const response = await api.get('/api/dashboard/stats');
            setStats(response.data);
            setError('');
        } catch (err) {
            console.error('Error fetching dashboard stats:', err);
            setError('Failed to load dashboard statistics');
        } finally {
            setLoading(false);
        }
    };

    const StatCard = ({ title, value, icon: Icon, gradient, link }) => (
        <div
            onClick={() => link && navigate(link)}
            className={`card-glass ${link ? 'cursor-pointer' : ''} group`}
        >
            <div className="flex items-start justify-between">
                <div className="flex-1">
                    <p className="text-sm font-medium text-gray-400 mb-2">{title}</p>
                    <p className="text-4xl font-bold text-white mb-3">{value}</p>
                    <div className="flex items-center gap-2 text-green-400">
                        <TrendingUp className="w-4 h-4" />
                        <span className="text-sm font-medium">Active</span>
                    </div>
                </div>
                <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${gradient} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                    <Icon className="w-8 h-8 text-white" />
                </div>
            </div>
        </div>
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
                            <h2 className="text-4xl font-bold text-gradient-primary mb-2">
                                Dashboard
                            </h2>
                            <p className="text-gray-300">Welcome back! Here's your overview</p>
                        </div>

                        {loading ? (
                            <div className="flex items-center justify-center h-64">
                                <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-purple-500"></div>
                            </div>
                        ) : error ? (
                            <div className="card-glass text-center py-16">
                                <p className="text-red-400">{error}</p>
                            </div>
                        ) : (
                            <>
                                {/* Stats Grid */}
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                                    <StatCard
                                        title="Total Employees"
                                        value={stats?.total_employees || 0}
                                        icon={Users}
                                        gradient="from-blue-500 to-cyan-500"
                                        link="/employees"
                                    />
                                    <StatCard
                                        title="Total Users"
                                        value={stats?.total_users || 0}
                                        icon={UserCheck}
                                        gradient="from-green-500 to-emerald-500"
                                        link="/users"
                                    />
                                    <StatCard
                                        title="Pending Salaries"
                                        value={stats?.pending_salaries || 0}
                                        icon={DollarSign}
                                        gradient="from-yellow-500 to-orange-500"
                                        link="/salary"
                                    />
                                    <StatCard
                                        title="Checked In Today"
                                        value={stats?.checked_in_today || 0}
                                        icon={Clock}
                                        gradient="from-purple-500 to-pink-500"
                                        link="/attendance"
                                    />
                                </div>

                                {/* Quick Actions & System Status */}
                                <div className="grid grid-cols-1 gap-6">
                                    {/* Quick Actions */}
                                    <div className="card-glass">
                                        <div className="flex items-center gap-3 mb-6">
                                            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                                                <TrendingUp className="w-6 h-6 text-white" />
                                            </div>
                                            <h3 className="text-2xl font-bold text-white">Quick Actions</h3>
                                        </div>
                                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                                            <button
                                                onClick={() => navigate('/employees')}
                                                className="glass p-4 rounded-xl text-white hover:bg-blue-500/20 transition-all duration-300 flex items-center gap-3 group"
                                            >
                                                <Users className="w-5 h-5 group-hover:scale-110 transition-transform" />
                                                <span className="font-medium">Manage Employees</span>
                                            </button>
                                            <button
                                                onClick={() => navigate('/attendance')}
                                                className="glass p-4 rounded-xl text-white hover:bg-green-500/20 transition-all duration-300 flex items-center gap-3 group"
                                            >
                                                <Calendar className="w-5 h-5 group-hover:scale-110 transition-transform" />
                                                <span className="font-medium">View Attendance</span>
                                            </button>
                                            <button
                                                onClick={() => navigate('/salary')}
                                                className="glass p-4 rounded-xl text-white hover:bg-yellow-500/20 transition-all duration-300 flex items-center gap-3 group"
                                            >
                                                <DollarSign className="w-5 h-5 group-hover:scale-110 transition-transform" />
                                                <span className="font-medium">Salary Management</span>
                                            </button>
                                            <button
                                                onClick={() => navigate('/users')}
                                                className="glass p-4 rounded-xl text-white hover:bg-purple-500/20 transition-all duration-300 flex items-center gap-3 group"
                                            >
                                                <UserCheck className="w-5 h-5 group-hover:scale-110 transition-transform" />
                                                <span className="font-medium">User Management</span>
                                            </button>
                                        </div>
                                    </div>

                                    {/* System Status */}
                                    <div className="card-glass">
                                        <div className="flex items-center gap-3 mb-6">
                                            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center animate-glow-pulse-success">
                                                <Activity className="w-6 h-6 text-white" />
                                            </div>
                                            <h3 className="text-2xl font-bold text-white">System Status</h3>
                                        </div>
                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                            <div className="glass-subtle p-4 rounded-xl">
                                                <div className="flex items-center gap-3">
                                                    <CheckCircle2 className="w-5 h-5 text-green-400" />
                                                    <div>
                                                        <p className="text-sm text-gray-400">Database</p>
                                                        <p className="text-lg font-semibold text-green-400">Connected</p>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="glass-subtle p-4 rounded-xl">
                                                <div className="flex items-center gap-3">
                                                    <CheckCircle2 className="w-5 h-5 text-green-400" />
                                                    <div>
                                                        <p className="text-sm text-gray-400">API Server</p>
                                                        <p className="text-lg font-semibold text-green-400">Running</p>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="glass-subtle p-4 rounded-xl">
                                                <div className="flex items-center gap-3">
                                                    <CheckCircle2 className="w-5 h-5 text-green-400" />
                                                    <div>
                                                        <p className="text-sm text-gray-400">Services</p>
                                                        <p className="text-lg font-semibold text-green-400">All Online</p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </>
                        )}
                    </div>
                </main>
            </div>
        </div>
    );
};

export default Dashboard;

import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Users, Calendar, DollarSign, UserCog } from 'lucide-react';

const Sidebar = () => {
    const menuItems = [
        { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
        { path: '/employees', icon: Users, label: 'Employees' },
        { path: '/attendance', icon: Calendar, label: 'Attendance' },
        { path: '/salary', icon: DollarSign, label: 'Salary' },
        { path: '/users', icon: UserCog, label: 'Users' },
    ];

    return (
        <aside className="glass-strong w-64 min-h-screen p-6 animate-slide-in-right">
            <nav className="space-y-2">
                {menuItems.map((item) => {
                    const Icon = item.icon;
                    return (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            className={({ isActive }) =>
                                `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group ${isActive
                                    ? 'glass-strong text-white'
                                    : 'text-gray-300 hover:glass hover:text-white'
                                }`
                            }
                            style={({ isActive }) =>
                                isActive
                                    ? { boxShadow: '0 0 20px rgba(102, 126, 234, 0.5)' }
                                    : {}
                            }
                        >
                            <Icon className="w-5 h-5 group-hover:scale-110 transition-transform" />
                            <span className="font-medium">{item.label}</span>
                            {({ isActive }) =>
                                isActive && (
                                    <div className="ml-auto w-2 h-2 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 animate-glow-pulse" />
                                )
                            }
                        </NavLink>
                    );
                })}
            </nav>

            {/* Decorative Element */}
            <div className="mt-8 p-4 glass rounded-xl">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-green-400 to-blue-500 flex items-center justify-center animate-float">
                        <span className="text-white text-xl">✨</span>
                    </div>
                    <div>
                        <p className="text-xs text-gray-300">System Status</p>
                        <p className="text-sm font-semibold text-green-400">All Systems Online</p>
                    </div>
                </div>
            </div>
        </aside>
    );
};

export default Sidebar;

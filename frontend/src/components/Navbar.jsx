import { useAuth } from '../auth/AuthContext';
import { LogOut, User } from 'lucide-react';

const Navbar = () => {
    const { user, logout } = useAuth();

    return (
        <nav className="glass-strong sticky top-0 z-50 px-6 py-4 animate-slide-down">
            <div className="flex items-center justify-between">
                {/* Left side - Title */}
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center animate-glow-pulse">
                        <span className="text-white font-bold text-xl">A</span>
                    </div>
                    <div>
                        <h1 className="text-xl font-bold text-white">Auto IN/OUT System</h1>
                        <p className="text-xs text-gray-300">Admin Dashboard</p>
                    </div>
                </div>

                {/* Right side - User info and logout */}
                <div className="flex items-center gap-4">
                    <div className="text-right">
                        <p className="text-sm font-medium text-white">{user?.username}</p>
                        <p className="text-xs text-gray-300 capitalize">{user?.role}</p>
                    </div>

                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center ring-2 ring-white/20">
                        <span className="text-white font-semibold text-sm">
                            {user?.username?.charAt(0).toUpperCase()}
                        </span>
                    </div>

                    <button
                        onClick={logout}
                        className="glass px-4 py-2 rounded-xl text-white hover:bg-red-500/20 transition-all duration-300 flex items-center gap-2 group"
                        style={{ boxShadow: '0 0 15px rgba(239, 68, 68, 0.3)' }}
                    >
                        <LogOut className="w-4 h-4 group-hover:rotate-12 transition-transform" />
                        <span className="text-sm font-medium">Logout</span>
                    </button>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;

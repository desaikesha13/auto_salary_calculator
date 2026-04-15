import { useState, useEffect } from 'react';
import { Calendar, Download, Search, Clock, CheckCircle2 } from 'lucide-react';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import { useToast } from '../components/ui/Toast';
import api from '../api/axios';
import { format } from 'date-fns';

const Attendance = () => {
    const [attendances, setAttendances] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
    const { showToast } = useToast();

    useEffect(() => {
        fetchAttendances();
    }, []);

    const fetchAttendances = async () => {
        try {
            const response = await api.get('/api/attendance');
            setAttendances(response.data);
        } catch (error) {
            console.error('Error fetching attendances:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleExportAttendance = () => {
        try {
            const headers = ['ID', 'Employee ID', 'Date', 'Check In', 'Check Out', 'Hours', 'Status'];
            const csvContent = [
                headers.join(','),
                ...filteredAttendances.map(att => [
                    att.id,
                    att.employee_id,
                    format(new Date(att.date), 'yyyy-MM-dd'),
                    att.check_in_time ? format(new Date(att.check_in_time), 'HH:mm') : '-',
                    att.check_out_time ? format(new Date(att.check_out_time), 'HH:mm') : '-',
                    att.total_hours.toFixed(2),
                    att.check_in_time ? (att.check_out_time ? 'Completed' : 'In Progress') : 'Absent'
                ].join(','))
            ].join('\\n');

            const blob = new Blob([csvContent], { type: 'text/csv' });
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `attendance_${selectedDate}.csv`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(url);

            showToast('Attendance data exported successfully', 'success');
        } catch (error) {
            showToast('Failed to export data', 'error');
        }
    };

    const getStatusBadge = (attendance) => {
        if (!attendance.check_in_time) {
            return <span className="badge-glass text-red-400">Absent</span>;
        }
        if (!attendance.check_out_time) {
            return <span className="badge-glass text-amber-300">In Progress</span>;
        }
        if (attendance.total_hours >= 8) {
            return <span className="badge-glass text-emerald-300">Full Day</span>;
        }
        return <span className="badge-glass text-sky-300">Half Day</span>;
    };

    const filteredAttendances = attendances.filter(att => {
        // Filter by selected date first
        const attDate = format(new Date(att.date), 'yyyy-MM-dd');
        if (attDate !== selectedDate) return false;

        // Then filter by search term
        return att.employee_id?.toString().includes(searchTerm);
    });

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
                                    <h1 className="text-4xl font-bold text-gradient-primary mb-2">
                                        Attendance
                                    </h1>
                                    <p className="text-gray-300">Track and manage employee attendance</p>
                                </div>
                                <button onClick={handleExportAttendance} className="btn-glass-primary flex items-center gap-2">
                                    <Download className="w-5 h-5" />
                                    Export
                                </button>
                            </div>
                        </div>

                        {/* Date Filter */}
                        <div className="mb-6">
                            <div className="flex items-center gap-4">
                                <div className="relative flex-1 max-w-xs">
                                    <Calendar className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                                    <input
                                        type="date"
                                        value={selectedDate}
                                        onChange={(e) => setSelectedDate(e.target.value)}
                                        className="input-glass pl-12 w-full"
                                    />
                                </div>
                                <div className="text-sm text-gray-400">
                                    Showing attendance for: <span className="text-white font-semibold">{format(new Date(selectedDate), 'MMM dd, yyyy')}</span>
                                </div>
                            </div>
                        </div>

                        {/* Search */}
                        <div className="mb-6">
                            <div className="relative">
                                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                                <input
                                    type="text"
                                    placeholder="Search by employee ID..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="input-glass pl-12 w-full"
                                />
                            </div>
                        </div>

                        {/* Table */}
                        {loading ? (
                            <div className="flex items-center justify-center h-64">
                                <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-purple-500"></div>
                            </div>
                        ) : filteredAttendances.length === 0 ? (
                            <div className="card-glass text-center py-16">
                                <div className="text-6xl mb-4">📅</div>
                                <h3 className="text-2xl font-bold text-white mb-2">No Attendance Records</h3>
                                <p className="text-gray-400">No attendance records found for {format(new Date(selectedDate), 'MMM dd, yyyy')}</p>
                            </div>
                        ) : (
                            <div className="card-glass overflow-hidden">
                                <div className="overflow-x-auto">
                                    <table className="w-full">
                                        <thead className="glass-strong">
                                            <tr>
                                                <th className="px-6 py-4 text-left text-sm font-semibold text-white">ID</th>
                                                <th className="px-6 py-4 text-left text-sm font-semibold text-white">Employee ID</th>
                                                <th className="px-6 py-4 text-left text-sm font-semibold text-white">Date</th>
                                                <th className="px-6 py-4 text-left text-sm font-semibold text-white">Check In</th>
                                                <th className="px-6 py-4 text-left text-sm font-semibold text-white">Check Out</th>
                                                <th className="px-6 py-4 text-left text-sm font-semibold text-white">Hours</th>
                                                <th className="px-6 py-4 text-center text-sm font-semibold text-white">Status</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {filteredAttendances.map((attendance, index) => (
                                                <tr
                                                    key={attendance.id}
                                                    className="glass-subtle hover:glass transition-all duration-300 border-b border-white/10"
                                                    style={{ animationDelay: `${index * 0.05}s` }}
                                                >
                                                    <td className="px-6 py-4 text-sm text-white">{attendance.id}</td>
                                                    <td className="px-6 py-4 text-sm text-white">{attendance.employee_id}</td>
                                                    <td className="px-6 py-4 text-sm text-white">
                                                        {format(new Date(attendance.date), 'MMM dd, yyyy')}
                                                    </td>
                                                    <td className="px-6 py-4 text-sm text-white">
                                                        {attendance.check_in_time ? (
                                                            <div className="flex items-center gap-2">
                                                                <Clock className="w-4 h-4 text-green-400" />
                                                                {format(new Date(attendance.check_in_time), 'HH:mm')}
                                                            </div>
                                                        ) : (
                                                            <span className="text-gray-500">-</span>
                                                        )}
                                                    </td>
                                                    <td className="px-6 py-4 text-sm text-white">
                                                        {attendance.check_out_time ? (
                                                            <div className="flex items-center gap-2">
                                                                <CheckCircle2 className="w-4 h-4 text-blue-400" />
                                                                {format(new Date(attendance.check_out_time), 'HH:mm')}
                                                            </div>
                                                        ) : (
                                                            <span className="text-gray-500">-</span>
                                                        )}
                                                    </td>
                                                    <td className="px-6 py-4 text-sm font-semibold text-gradient-success">
                                                        {attendance.total_hours.toFixed(2)}h
                                                    </td>
                                                    <td className="px-6 py-4 text-center">
                                                        {getStatusBadge(attendance)}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </div>
                </main>
            </div>
        </div>
    );
};

export default Attendance;

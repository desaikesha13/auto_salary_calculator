import { useState, useEffect } from 'react';
import { DollarSign, Download, Search, CheckCircle, Clock, TrendingUp } from 'lucide-react';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import Modal from '../components/Modal';
import { useToast } from '../components/ui/Toast';
import api from '../api/axios';

const Salary = () => {
    const [salaries, setSalaries] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [selectedSalary, setSelectedSalary] = useState(null);
    const [isSlipModalOpen, setIsSlipModalOpen] = useState(false);
    const [downloadingId, setDownloadingId] = useState(null);
    const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
    const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
    const { showToast } = useToast();

    useEffect(() => {
        fetchSalaries();
    }, []);

    const fetchSalaries = async () => {
        try {
            setLoading(true);
            const response = await api.get('/api/salary/all');
            setSalaries(response.data || []);
        } catch (error) {
            console.error('Failed to fetch salaries:', error);
            showToast('Failed to load salary data', 'error');
            setSalaries([]);
        } finally {
            setLoading(false);
        }
    };

    const handleViewSlip = (salary) => {
        setSelectedSalary(salary);
        setIsSlipModalOpen(true);
    };

    const handleDownloadSlip = async (salary) => {
        try {
            setDownloadingId(salary.id);

            // Generate slip content as HTML
            const slipHTML = generateSlipHTML(salary);

            // Create a blob and download
            const blob = new Blob([slipHTML], { type: 'text/html' });
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `salary-slip_emp${salary.employee_id}_${salary.month}-${salary.year}.html`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(url);

            showToast('Salary slip downloaded successfully! 📄', 'success');
        } catch (error) {
            console.error('Download error:', error);
            showToast('Failed to download salary slip', 'error');
        } finally {
            setDownloadingId(null);
        }
    };

    const generateSlipHTML = (salary) => {
        return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Salary Slip - Employee #${salary.employee_id}</title>
    <style>
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            max-width: 800px;
            margin: 40px auto;
            padding: 20px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        }
        .slip-container {
            background: white;
            border-radius: 12px;
            padding: 40px;
            box-shadow: 0 10px 40px rgba(0,0,0,0.2);
        }
        .header {
            text-align: center;
            border-bottom: 3px solid #667eea;
            padding-bottom: 20px;
            margin-bottom: 30px;
        }
        .header h1 {
            color: #667eea;
            margin: 0;
            font-size: 32px;
        }
        .header p {
            color: #666;
            margin: 5px 0;
        }
        .info-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 20px;
            margin: 30px 0;
        }
        .info-item {
            padding: 15px;
            background: #f8f9fa;
            border-radius: 8px;
        }
        .info-label {
            font-size: 12px;
            color: #666;
            text-transform: uppercase;
            margin-bottom: 5px;
        }
        .info-value {
            font-size: 18px;
            font-weight: bold;
            color: #333;
        }
        .amount-section {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 30px;
            border-radius: 12px;
            text-align: center;
            margin: 30px 0;
        }
        .amount-section h2 {
            margin: 0 0 10px 0;
            font-size: 16px;
            opacity: 0.9;
        }
        .amount-section .amount {
            font-size: 48px;
            font-weight: bold;
            margin: 0;
        }
        .status-badge {
            display: inline-block;
            padding: 8px 20px;
            border-radius: 20px;
            font-weight: bold;
            margin-top: 20px;
        }
        .status-paid {
            background: #10b981;
            color: white;
        }
        .footer {
            text-align: center;
            margin-top: 40px;
            padding-top: 20px;
            border-top: 2px solid #e5e7eb;
            color: #666;
            font-size: 14px;
        }
    </style>
</head>
<body>
    <div class="slip-container">
        <div class="header">
            <h1>Salary Slip</h1>
            <p>Auto IN/OUT System</p>
            <p>Generated on ${new Date().toLocaleDateString()}</p>
        </div>
        
        <div class="info-grid">
            <div class="info-item">
                <div class="info-label">Employee ID</div>
                <div class="info-value">#${salary.employee_id}</div>
            </div>
            <div class="info-item">
                <div class="info-label">Period</div>
                <div class="info-value">${salary.month}/${salary.year}</div>
            </div>
            <div class="info-item">
                <div class="info-label">Total Hours</div>
                <div class="info-value">${salary.total_hours.toFixed(2)} hrs</div>
            </div>
            <div class="info-item">
                <div class="info-label">Status</div>
                <div class="info-value">${salary.status}</div>
            </div>
        </div>
        
        <div class="amount-section">
            <h2>Total Salary Amount</h2>
            <p class="amount">₹${salary.total_salary.toLocaleString()}</p>
            <span class="status-badge status-paid">✓ PAID</span>
        </div>
        
        <div class="footer">
            <p>This is a computer-generated salary slip and does not require a signature.</p>
            <p>© ${new Date().getFullYear()} Auto IN/OUT System. All rights reserved.</p>
        </div>
    </div>
</body>
</html>
        `.trim();
    };

    const handleMarkAsPaid = async (salaryId) => {
        try {
            await api.put(`/api/salary/${salaryId}/mark-paid`);
            showToast('Salary marked as paid successfully! 💰', 'success');
            fetchSalaries();
        } catch (error) {
            console.error('Mark as paid error:', error);
            showToast(error.response?.data?.detail || 'Failed to mark salary as paid. Please try again.', 'error');
        }
    };

    const handleExportSalary = () => {
        try {
            const headers = ['ID', 'Employee ID', 'Month', 'Year', 'Hours', 'Amount', 'Status'];
            const csvContent = [
                headers.join(','),
                ...filteredSalaries.map(salary => [
                    salary.id,
                    salary.employee_id,
                    salary.month,
                    salary.year,
                    salary.total_hours.toFixed(2),
                    salary.total_salary,
                    salary.status
                ].join(','))
            ].join('\\n');

            const blob = new Blob([csvContent], { type: 'text/csv' });
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `salary_${selectedMonth}-${selectedYear}.csv`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(url);

            showToast('Salary data exported successfully', 'success');
        } catch (error) {
            showToast('Failed to export data', 'error');
        }
    };

    const getStatusBadge = (status) => {
        const statusUpper = status?.toUpperCase();

        if (statusUpper === 'PENDING') {
            return (
                <span className="badge-glass text-amber-300 flex items-center gap-1.5 px-3 py-1.5" style={{ boxShadow: '0 0 15px rgba(252, 211, 77, 0.4)' }}>
                    <Clock className="w-3.5 h-3.5 animate-pulse" />
                    <span className="font-semibold">Pending</span>
                </span>
            );
        } else if (statusUpper === 'PAID') {
            return (
                <span className="badge-glass text-emerald-300 flex items-center gap-1.5 px-3 py-1.5" style={{ boxShadow: '0 0 15px rgba(110, 231, 183, 0.4)' }}>
                    <CheckCircle className="w-3.5 h-3.5" />
                    <span className="font-semibold">Paid</span>
                </span>
            );
        } else if (statusUpper === 'PROCESSING') {
            return (
                <span className="badge-glass text-sky-300 flex items-center gap-1.5 px-3 py-1.5" style={{ boxShadow: '0 0 15px rgba(125, 211, 252, 0.4)' }}>
                    <TrendingUp className="w-3.5 h-3.5" />
                    <span className="font-semibold">Processing</span>
                </span>
            );
        }

        return <span className="badge-glass text-gray-400">{status}</span>;
    };

    const filteredSalaries = salaries.filter(salary => {
        // Filter by selected month and year first
        if (salary.month !== selectedMonth || salary.year !== selectedYear) {
            return false;
        }

        // Then filter by search and status
        const matchesSearch = salary.employee_id?.toString().includes(searchTerm);
        const matchesStatus = statusFilter === 'all' || salary.status === statusFilter;
        return matchesSearch && matchesStatus;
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
                                        Salary Management
                                    </h1>
                                    <p className="text-gray-300">Calculate and manage employee salaries</p>
                                </div>
                                <button onClick={handleExportSalary} className="btn-glass-primary flex items-center gap-2">
                                    <Download className="w-5 h-5" />
                                    Export
                                </button>
                            </div>
                        </div>

                        {/* Month-Year Filter */}
                        <div className="mb-6">
                            <div className="flex items-center gap-4">
                                <div className="flex items-center gap-3">
                                    <select
                                        value={selectedMonth}
                                        onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
                                        className="input-glass px-4 py-3"
                                    >
                                        <option value={1}>January</option>
                                        <option value={2}>February</option>
                                        <option value={3}>March</option>
                                        <option value={4}>April</option>
                                        <option value={5}>May</option>
                                        <option value={6}>June</option>
                                        <option value={7}>July</option>
                                        <option value={8}>August</option>
                                        <option value={9}>September</option>
                                        <option value={10}>October</option>
                                        <option value={11}>November</option>
                                        <option value={12}>December</option>
                                    </select>
                                    <select
                                        value={selectedYear}
                                        onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                                        className="input-glass px-4 py-3"
                                    >
                                        {Array.from({ length: 11 }, (_, i) => new Date().getFullYear() - 5 + i).map(year => (
                                            <option key={year} value={year}>{year}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="text-sm text-gray-400">
                                    Showing salaries for: <span className="text-white font-semibold">{new Date(selectedYear, selectedMonth - 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</span>
                                </div>
                            </div>
                        </div>

                        {/* Filters */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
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
                            <select
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                                className="input-glass"
                            >
                                <option value="all">All Status</option>
                                <option value="PENDING">Pending</option>
                                <option value="PAID">Paid</option>
                                <option value="PROCESSING">Processing</option>
                            </select>
                        </div>

                        {/* Table */}
                        {loading ? (
                            <div className="flex items-center justify-center h-64">
                                <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-purple-500"></div>
                            </div>
                        ) : filteredSalaries.length === 0 ? (
                            <div className="card-glass text-center py-16">
                                <div className="text-6xl mb-4">💰</div>
                                <h3 className="text-2xl font-bold text-white mb-2">No Salary Records</h3>
                                <p className="text-gray-400">No salary records found for {new Date(selectedYear, selectedMonth - 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</p>
                            </div>
                        ) : (
                            <div className="card-glass overflow-hidden">
                                <div className="overflow-x-auto">
                                    <table className="w-full">
                                        <thead className="glass-strong">
                                            <tr>
                                                <th className="px-6 py-4 text-left text-sm font-semibold text-white">ID</th>
                                                <th className="px-6 py-4 text-left text-sm font-semibold text-white">Employee ID</th>
                                                <th className="px-6 py-4 text-left text-sm font-semibold text-white">Period</th>
                                                <th className="px-6 py-4 text-left text-sm font-semibold text-white">Hours</th>
                                                <th className="px-6 py-4 text-left text-sm font-semibold text-white">Amount</th>
                                                <th className="px-6 py-4 text-center text-sm font-semibold text-white">Status</th>
                                                <th className="px-6 py-4 text-center text-sm font-semibold text-white">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {filteredSalaries.map((salary, index) => (
                                                <tr
                                                    key={salary.id}
                                                    className="glass-subtle hover:glass transition-all duration-300 border-b border-white/10"
                                                    style={{ animationDelay: `${index * 0.05}s` }}
                                                >
                                                    <td className="px-6 py-4 text-sm text-white">{salary.id}</td>
                                                    <td className="px-6 py-4 text-sm text-white">
                                                        <div className="flex items-center gap-2">
                                                            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold">
                                                                {salary.employee_id}
                                                            </div>
                                                            <span>Employee #{salary.employee_id}</span>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 text-sm text-white">
                                                        {`${salary.month}/${salary.year}`}
                                                    </td>
                                                    <td className="px-6 py-4 text-sm text-white">
                                                        {salary.total_hours.toFixed(2)}h
                                                    </td>
                                                    <td className="px-6 py-4 text-lg font-bold text-gradient-success">
                                                        ₹{salary.total_salary.toLocaleString()}
                                                    </td>
                                                    <td className="px-6 py-4 text-center">
                                                        {getStatusBadge(salary.status)}
                                                    </td>
                                                    <td className="px-6 py-4 text-center">
                                                        <div className="flex items-center justify-center gap-2">
                                                            {salary.total_salary === 0 ? (
                                                                <span className="badge-glass text-gray-500 px-3 py-2">
                                                                    <span className="text-sm font-medium">No Amount</span>
                                                                </span>
                                                            ) : salary.status?.toUpperCase() === 'PENDING' ? (
                                                                <button
                                                                    onClick={() => handleMarkAsPaid(salary.id)}
                                                                    className="glass px-4 py-2.5 rounded-xl text-white hover:bg-green-500/30 transition-all duration-300 flex items-center gap-2 group transform hover:scale-105"
                                                                    style={{ boxShadow: '0 0 20px rgba(16, 185, 129, 0.4)' }}
                                                                    title="Mark salary as paid"
                                                                >
                                                                    <svg className="w-4 h-4 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                                                                    </svg>
                                                                    <span className="text-sm font-semibold">Pay Now</span>
                                                                </button>
                                                            ) : salary.status?.toUpperCase() === 'PAID' ? (
                                                                <>
                                                                    <button
                                                                        onClick={() => handleViewSlip(salary)}
                                                                        className="glass px-3 py-2 rounded-xl text-blue-400 hover:bg-blue-500/20 transition-all duration-300 flex items-center gap-2 group"
                                                                        title="View Salary Slip"
                                                                    >
                                                                        <svg className="w-4 h-4 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                                        </svg>
                                                                        <span className="text-sm font-medium">View Slip</span>
                                                                    </button>
                                                                    <button
                                                                        onClick={() => handleDownloadSlip(salary)}
                                                                        disabled={downloadingId === salary.id}
                                                                        className="glass p-2 rounded-xl text-purple-400 hover:bg-purple-500/20 transition-all duration-300 group disabled:opacity-50 disabled:cursor-not-allowed"
                                                                        title="Download Salary Slip"
                                                                    >
                                                                        {downloadingId === salary.id ? (
                                                                            <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                                                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                                                            </svg>
                                                                        ) : (
                                                                            <Download className="w-4 h-4 group-hover:scale-110 transition-transform" />
                                                                        )}
                                                                    </button>
                                                                </>
                                                            ) : (
                                                                <button
                                                                    className="glass px-3 py-2 rounded-xl text-yellow-400 hover:bg-yellow-500/20 transition-all duration-300 flex items-center gap-2 group"
                                                                    title="Processing"
                                                                >
                                                                    <Clock className="w-4 h-4 group-hover:scale-110 transition-transform" />
                                                                    <span className="text-sm font-medium">Processing</span>
                                                                </button>
                                                            )}
                                                        </div>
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

            {/* Salary Slip Modal */}
            {selectedSalary && (
                <Modal
                    isOpen={isSlipModalOpen}
                    onClose={() => setIsSlipModalOpen(false)}
                    title="Salary Slip"
                >
                    <div className="space-y-6">
                        {/* Header */}
                        <div className="text-center pb-4 border-b border-white/10">
                            <h3 className="text-2xl font-bold text-gradient-primary mb-2">
                                Auto IN/OUT System
                            </h3>
                            <p className="text-sm text-gray-400">
                                Generated on {new Date().toLocaleDateString()}
                            </p>
                        </div>

                        {/* Employee Details Grid */}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="glass-subtle p-4 rounded-xl">
                                <p className="text-xs text-gray-400 mb-1">Employee ID</p>
                                <p className="text-lg font-bold text-white">#{selectedSalary.employee_id}</p>
                            </div>
                            <div className="glass-subtle p-4 rounded-xl">
                                <p className="text-xs text-gray-400 mb-1">Period</p>
                                <p className="text-lg font-bold text-white">{selectedSalary.month}/{selectedSalary.year}</p>
                            </div>
                            <div className="glass-subtle p-4 rounded-xl">
                                <p className="text-xs text-gray-400 mb-1">Total Hours</p>
                                <p className="text-lg font-bold text-white">{selectedSalary.total_hours.toFixed(2)} hrs</p>
                            </div>
                            <div className="glass-subtle p-4 rounded-xl">
                                <p className="text-xs text-gray-400 mb-1">Status</p>
                                <p className="text-lg font-bold text-green-400">{selectedSalary.status}</p>
                            </div>
                        </div>

                        {/* Amount Section */}
                        <div className="glass-strong p-6 rounded-2xl text-center" style={{ boxShadow: '0 0 30px rgba(102, 126, 234, 0.3)' }}>
                            <p className="text-sm text-gray-300 mb-2">Total Salary Amount</p>
                            <p className="text-5xl font-bold text-gradient-success mb-3">
                                ₹{selectedSalary.total_salary.toLocaleString()}
                            </p>
                            <span className="badge-glass text-green-400 px-4 py-2">
                                <CheckCircle className="w-4 h-4 inline mr-2" />
                                PAID
                            </span>
                        </div>

                        {/* Actions */}
                        <div className="flex gap-3 pt-4">
                            <button
                                onClick={() => handleDownloadSlip(selectedSalary)}
                                className="flex-1 btn-glass-primary flex items-center justify-center gap-2"
                            >
                                <Download className="w-5 h-5" />
                                Download Slip
                            </button>
                            <button
                                onClick={() => setIsSlipModalOpen(false)}
                                className="flex-1 glass px-4 py-3 rounded-xl text-white hover:bg-gray-500/20 transition-all"
                            >
                                Close
                            </button>
                        </div>

                        {/* Footer */}
                        <div className="text-center pt-4 border-t border-white/10">
                            <p className="text-xs text-gray-400">
                                This is a computer-generated salary slip and does not require a signature.
                            </p>
                        </div>
                    </div>
                </Modal>
            )}
        </div>
    );
};

export default Salary;

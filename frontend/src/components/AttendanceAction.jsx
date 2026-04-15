import React, { useState, useEffect } from 'react';
import { Clock, CheckCircle, LogIn, LogOut } from 'lucide-react';
import api from '../api/axios';
import Card from './ui/Card';
import Button from './ui/Button';
import { useToast } from './ui/Toast';
import { format } from 'date-fns';

const AttendanceAction = ({ employeeId }) => {
    const [status, setStatus] = useState(null);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const { showToast } = useToast();

    const fetchStatus = async () => {
        try {
            setLoading(true);
            const response = await api.get('/api/attendance/status');
            setStatus(response.data);
        } catch (error) {
            console.error('Failed to fetch attendance status:', error);
            // If status endpoint doesn't exist, assume not checked in
            setStatus({ isCheckedIn: false });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStatus();
    }, []);

    const handleCheckIn = async () => {
        try {
            setActionLoading(true);
            await api.post('/api/attendance/check-in');
            showToast('Checked in successfully!', 'success');
            await fetchStatus();
        } catch (error) {
            showToast(error.response?.data?.detail || 'Failed to check in', 'error');
        } finally {
            setActionLoading(false);
        }
    };

    const handleCheckOut = async () => {
        try {
            setActionLoading(true);
            await api.post('/api/attendance/check-out');
            showToast('Checked out successfully!', 'success');
            await fetchStatus();
        } catch (error) {
            showToast(error.response?.data?.detail || 'Failed to check out', 'error');
        } finally {
            setActionLoading(false);
        }
    };

    if (loading) {
        return (
            <Card className="animate-pulse">
                <div className="h-32 bg-gray-200 rounded"></div>
            </Card>
        );
    }

    const isCheckedIn = status?.isCheckedIn || status?.check_in_time;

    return (
        <Card variant="gradient" className="relative overflow-hidden">
            {/* Background decoration */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-200 rounded-full opacity-20 -mr-16 -mt-16"></div>

            <div className="relative z-10">
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                        <div className="bg-blue-600 p-3 rounded-lg">
                            <Clock className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900">Attendance</h3>
                            <p className="text-sm text-gray-600">
                                {format(new Date(), 'EEEE, MMMM d, yyyy')}
                            </p>
                        </div>
                    </div>
                    {isCheckedIn && (
                        <div className="flex items-center gap-2 bg-green-100 px-3 py-1.5 rounded-full">
                            <CheckCircle className="w-4 h-4 text-green-600" />
                            <span className="text-sm font-medium text-green-700">Active</span>
                        </div>
                    )}
                </div>

                {status?.check_in_time && (
                    <div className="mb-4 p-3 bg-white bg-opacity-60 rounded-lg">
                        <div className="flex justify-between text-sm">
                            <span className="text-gray-600">Check-in:</span>
                            <span className="font-medium text-gray-900">
                                {format(new Date(status.check_in_time), 'h:mm a')}
                            </span>
                        </div>
                        {status?.check_out_time && (
                            <div className="flex justify-between text-sm mt-2">
                                <span className="text-gray-600">Check-out:</span>
                                <span className="font-medium text-gray-900">
                                    {format(new Date(status.check_out_time), 'h:mm a')}
                                </span>
                            </div>
                        )}
                    </div>
                )}

                {!isCheckedIn ? (
                    <Button
                        variant="success"
                        className="w-full"
                        onClick={handleCheckIn}
                        loading={actionLoading}
                        icon={LogIn}
                    >
                        Check In
                    </Button>
                ) : !status?.check_out_time ? (
                    <Button
                        variant="danger"
                        className="w-full"
                        onClick={handleCheckOut}
                        loading={actionLoading}
                        icon={LogOut}
                    >
                        Check Out
                    </Button>
                ) : (
                    <div className="text-center py-2 text-sm text-gray-600">
                        Attendance completed for today
                    </div>
                )}
            </div>
        </Card>
    );
};

export default AttendanceAction;

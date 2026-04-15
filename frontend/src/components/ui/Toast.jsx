import React, { createContext, useContext, useState, useCallback } from 'react';
import { X, CheckCircle, AlertCircle, Info, AlertTriangle } from 'lucide-react';

const ToastContext = createContext();

export const useToast = () => {
    const context = useContext(ToastContext);
    if (!context) {
        throw new Error('useToast must be used within ToastProvider');
    }
    return context;
};

export const ToastProvider = ({ children }) => {
    const [toasts, setToasts] = useState([]);

    const showToast = useCallback((message, type = 'info', duration = 3000) => {
        const id = Date.now();
        setToasts(prev => [...prev, { id, message, type }]);

        if (duration > 0) {
            setTimeout(() => {
                setToasts(prev => prev.filter(toast => toast.id !== id));
            }, duration);
        }
    }, []);

    const removeToast = useCallback((id) => {
        setToasts(prev => prev.filter(toast => toast.id !== id));
    }, []);

    return (
        <ToastContext.Provider value={{ showToast }}>
            {children}
            <div className="fixed top-4 right-4 z-50 space-y-2">
                {toasts.map(toast => (
                    <Toast key={toast.id} {...toast} onClose={() => removeToast(toast.id)} />
                ))}
            </div>
        </ToastContext.Provider>
    );
};

const Toast = ({ message, type, onClose }) => {
    const config = {
        success: {
            icon: CheckCircle,
            className: 'bg-green-50 border-green-200 text-green-800',
            iconColor: 'text-green-600',
        },
        error: {
            icon: AlertCircle,
            className: 'bg-red-50 border-red-200 text-red-800',
            iconColor: 'text-red-600',
        },
        warning: {
            icon: AlertTriangle,
            className: 'bg-yellow-50 border-yellow-200 text-yellow-800',
            iconColor: 'text-yellow-600',
        },
        info: {
            icon: Info,
            className: 'bg-blue-50 border-blue-200 text-blue-800',
            iconColor: 'text-blue-600',
        },
    };

    const { icon: Icon, className, iconColor } = config[type] || config.info;

    return (
        <div
            className={`
        ${className}
        border rounded-lg shadow-lg p-4 min-w-[300px] max-w-md
        flex items-start gap-3
        animate-slide-in-right
      `}
        >
            <Icon className={`w-5 h-5 ${iconColor} flex-shrink-0 mt-0.5`} />
            <p className="flex-1 text-sm font-medium">{message}</p>
            <button
                onClick={onClose}
                className="text-gray-400 hover:text-gray-600 transition-colors"
            >
                <X className="w-4 h-4" />
            </button>
        </div>
    );
};

export default Toast;

import React from 'react';

const Card = ({ children, className = '', variant = 'default', hover = false, onClick }) => {
    const variants = {
        default: 'bg-white border border-gray-200',
        gradient: 'bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-100',
        dark: 'bg-gray-800 border border-gray-700 text-white',
    };

    const hoverClass = hover ? 'hover:shadow-lg hover:-translate-y-1 transition-all duration-300 cursor-pointer' : '';

    return (
        <div
            className={`rounded-xl shadow-md p-6 ${variants[variant]} ${hoverClass} ${className}`}
            onClick={onClick}
        >
            {children}
        </div>
    );
};

export default Card;

import React from 'react';
import { FileX, Users, Calendar, DollarSign } from 'lucide-react';

const EmptyState = ({
    icon: Icon,
    title,
    description,
    action,
    type = 'default'
}) => {
    const defaultIcons = {
        attendance: Calendar,
        employees: Users,
        salary: DollarSign,
        default: FileX,
    };

    const DisplayIcon = Icon || defaultIcons[type];

    return (
        <div className="flex flex-col items-center justify-center py-12 px-4">
            <div className="bg-gray-100 rounded-full p-6 mb-4">
                <DisplayIcon className="w-12 h-12 text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
            <p className="text-gray-500 text-center max-w-md mb-6">{description}</p>
            {action && <div>{action}</div>}
        </div>
    );
};

export default EmptyState;

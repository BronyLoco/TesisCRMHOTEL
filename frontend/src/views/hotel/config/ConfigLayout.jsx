// src/views/hotel/config/ConfigLayout.jsx
import React from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import { BedDouble, Users, History } from 'lucide-react';

const ConfigLayout = () => {
  const tabs = [
    { name: 'Habitaciones', path: 'rooms', icon: <BedDouble size={18} /> },
    { name: 'Personal', path: 'staff', icon: <Users size={18} /> },
    { name: 'Auditoría', path: 'audit', icon: <History size={18} /> },
  ];

  return (
    <div className="space-y-6">
      <div className="border-b border-gray-200">
        <nav className="flex gap-8">
          {tabs.map((tab) => (
            <NavLink
              key={tab.path}
              to={tab.path}
              className={({ isActive }) =>
                `flex items-center gap-2 py-4 px-1 border-b-2 font-medium text-sm transition-all ${
                  isActive
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`
              }
            >
              {tab.icon}
              {tab.name}
            </NavLink>
          ))}
        </nav>
      </div>
      <div className="pt-2">
        <Outlet /> {/* Aquí se cargará RoomManagement, StaffManagement o AuditLog */}
      </div>
    </div>
  );
};

export default ConfigLayout;
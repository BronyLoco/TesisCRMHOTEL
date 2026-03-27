// src/views/hotel/HotelLayout.jsx
import React from 'react';
import { Outlet, NavLink, useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { LayoutDashboard, Calendar, BarChart3, Settings, LogOut, ChevronLeft } from 'lucide-react';

const HotelLayout = () => {
  const { hotelId } = useParams();
  const { user, currentHotel } = useAuth();
  const navigate = useNavigate();

  const menuItems = [
    { name: 'Recepción', path: 'reception', icon: <LayoutDashboard size={20} /> },
    { name: 'Calendario', path: 'calendar', icon: <Calendar size={20} /> },
    { name: 'Reportes', path: 'reports', icon: <BarChart3 size={20} /> },
    { name: 'Configuración', path: 'config/audit', icon: <Settings size={20} /> },
  ];

  return (
    <div className="flex h-screen bg-gray-100">
      {/* SIDEBAR OPERATIVA */}
      <aside className="w-64 bg-white border-r flex flex-col">
        <div className="p-6 border-b">
          <button 
            onClick={() => navigate('/select-hotel')}
            className="flex items-center gap-2 text-xs font-bold text-blue-600 mb-2 hover:underline"
          >
            <ChevronLeft size={14} /> VOLVER A MIS HOTELES
          </button>
          <h2 className="text-xl font-black text-gray-800 truncate">
            {currentHotel?.name || `Hotel #${hotelId}`}
          </h2>
          <p className="text-xs text-gray-500 uppercase tracking-widest">{user?.role}</p>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${
                  isActive 
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' 
                    : 'text-gray-500 hover:bg-gray-50'
                }`
              }
            >
              {item.icon}
              {item.name}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t bg-gray-50">
          <div className="flex items-center gap-3 px-4 py-2">
            <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold">
              {user?.name?.charAt(0) || 'U'}
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-bold text-gray-800 truncate">{user?.name}</p>
              <p className="text-xs text-gray-400 truncate">{user?.email}</p>
            </div>
          </div>
        </div>
      </aside>

      {/* CONTENIDO PRINCIPAL */}
      <main className="flex-1 overflow-y-auto">
        <header className="h-16 bg-white border-b flex items-center justify-between px-8 sticky top-0 z-10">
          <span className="text-sm font-medium text-gray-500">
            SaaS Hotel Management &gt; <span className="text-gray-900 font-bold">Dashboard</span>
          </span>
          {/* Aquí podrías poner notificaciones o selector de idioma */}
        </header>
        
        <div className="p-8">
          <Outlet /> {/* AQUÍ se renderizarán Reception, Calendar, etc. */}
        </div>
      </main>
    </div>
  );
};

export default HotelLayout;
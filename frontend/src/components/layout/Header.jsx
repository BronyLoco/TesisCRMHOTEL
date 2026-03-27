import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { User, LogOut, Shield } from 'lucide-react';

const Header = () => {
  const { user, logout } = useAuth();

  return (
    <header className="bg-white border-b border-gray-200 h-16 flex items-center justify-between px-8 shadow-sm">
      <div className="flex items-center gap-4">
        <div className="bg-blue-600 p-2 rounded-lg text-white">
          <Shield size={20} />
        </div>
        <span className="font-bold text-gray-800">SaaS Hotel System</span>
      </div>

      <div className="flex items-center gap-4">
        <div className="text-right border-r pr-4 border-gray-200">
          <p className="text-sm font-bold text-gray-900">{user?.username}</p>
          <p className="text-[10px] text-gray-500 uppercase font-bold tracking-wider">
            ID: {user?.id} | {user?.role}
          </p>
        </div>
        
        <button 
          onClick={logout}
          className="flex items-center gap-2 text-gray-500 hover:text-red-600 transition-colors"
        >
          <LogOut size={18} />
          <span className="text-sm font-medium">Salir</span>
        </button>
      </div>
    </header>
  );
};

export default Header;
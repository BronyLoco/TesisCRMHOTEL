import React, { useState } from 'react';
import { X, Building2, MapPin, Globe, Clock, DollarSign, Star } from 'lucide-react';

const CreateHotelModal = ({ isOpen, onClose, onSubmit }) => {
  const [formData, setFormData] = useState({
    name: '',
    address: '',
    city: '',
    country: 'BO',
    stars: 3,
    currency: 'BOB',
    checkInTime: '14:00',
    checkOutTime: '12:00',
    phone: '',
    email: ''
  });

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b sticky top-0 bg-white z-10">
          <div className="flex items-center gap-3">
            <div className="bg-blue-100 p-2 rounded-lg text-blue-600">
              <Building2 size={24} />
            </div>
            <h2 className="text-xl font-bold text-gray-800">Registrar Nuevo Hotel</h2>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Información Básica */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-sm font-semibold text-gray-700">Nombre del Hotel *</label>
              <input 
                required name="name" value={formData.name} onChange={handleChange}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                placeholder="Ej. Grand Hotel Central"
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-semibold text-gray-700">Estrellas</label>
              <select 
                name="stars" value={formData.stars} onChange={handleChange}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              >
                {[1, 2, 3, 4, 5].map(s => <option key={s} value={s}>{s} Estrellas</option>)}
              </select>
            </div>
          </div>

          {/* Ubicación */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-blue-600 font-medium border-b pb-1">
              <MapPin size={18} /> <span>Ubicación</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2 space-y-1">
                <label className="text-sm text-gray-600">Dirección</label>
                <input name="address" value={formData.address} onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg outline-none" placeholder="Calle Falsa 123" />
              </div>
              <div className="space-y-1">
                <label className="text-sm text-gray-600">Ciudad</label>
                <input name="city" value={formData.city} onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg outline-none" placeholder="Tarija" />
              </div>
            </div>
          </div>

          {/* Configuración Operativa */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-gray-50 p-4 rounded-xl">
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-500 uppercase flex items-center gap-1">
                <Clock size={12} /> Check-In
              </label>
              <input type="time" name="checkInTime" value={formData.checkInTime} onChange={handleChange}
                className="w-full px-3 py-2 border rounded-lg text-sm" />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-500 uppercase flex items-center gap-1">
                <Clock size={12} /> Check-Out
              </label>
              <input type="time" name="checkOutTime" value={formData.checkOutTime} onChange={handleChange}
                className="w-full px-3 py-2 border rounded-lg text-sm" />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-500 uppercase flex items-center gap-1">
                <DollarSign size={12} /> Moneda
              </label>
              <select name="currency" value={formData.currency} onChange={handleChange}
                className="w-full px-3 py-2 border rounded-lg text-sm">
                <option value="BOB">Bolivianos (BOB)</option>
                <option value="USD">Dólares (USD)</option>
              </select>
            </div>
          </div>

          {/* Botones */}
          <div className="flex justify-end gap-3 pt-4">
            <button 
              type="button" onClick={onClose}
              className="px-6 py-2 text-gray-600 font-medium hover:bg-gray-100 rounded-lg transition-colors"
            >
              Cancelar
            </button>
            <button 
              type="submit"
              className="px-6 py-2 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 shadow-lg shadow-blue-200 transition-all"
            >
              Guardar Hotel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateHotelModal;
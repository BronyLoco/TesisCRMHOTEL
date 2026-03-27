// src/components/hotels/RoomForm.jsx
import React, { useState } from 'react';
import { Plus, Trash2, Save, X } from 'lucide-react';

const RoomForm = ({ hotelId, tenantId, roomTypes, onSubmit, onClose }) => {
  const [formData, setFormData] = useState({
    number: '',
    floor: '',
    roomTypeId: '',
    maxOccupancy: 2,
    status: 'AVAILABLE',
    beds: [] // Array para el modelo RoomBed
  });

  const addBed = () => {
    setFormData({
      ...formData,
      beds: [...formData.beds, { bedType: 'SINGLE', label: `Cama ${formData.beds.length + 1}` }]
    });
  };

  const removeBed = (index) => {
    const newBeds = formData.beds.filter((_, i) => i !== index);
    setFormData({ ...formData, beds: newBeds });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Estructura final según tus modelos Room.js y RoomBed.js
    const payload = {
      ...formData,
      hotelId: parseInt(hotelId),
      tenantId: parseInt(tenantId),
      roomTypeId: formData.roomTypeId ? parseInt(formData.roomTypeId) : null
    };
    onSubmit(payload);
  };

  return (
    <div className="bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden">
      <div className="bg-gray-900 p-6 flex justify-between items-center">
        <div>
          <h2 className="text-xl font-black text-white uppercase tracking-tight">Nueva Habitación</h2>
          <p className="text-blue-400 text-xs font-bold">Configuración técnica de unidad</p>
        </div>
        <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
          <X size={24} />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-gray-500 mb-1 uppercase">Número</label>
            <input 
              required
              className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              placeholder="Ej: 101"
              value={formData.number}
              onChange={(e) => setFormData({...formData, number: e.target.value})}
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-500 mb-1 uppercase">Piso</label>
            <input 
              className="w-full p-2 border rounded-lg"
              placeholder="Ej: 1"
              value={formData.floor}
              onChange={(e) => setFormData({...formData, floor: e.target.value})}
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-gray-500 mb-1 uppercase">Tipo de Habitación (Modelo RoomType)</label>
          <select 
            className="w-full p-2 border rounded-lg"
            value={formData.roomTypeId}
            onChange={(e) => setFormData({...formData, roomTypeId: e.target.value})}
          >
            <option value="">Seleccionar tipo...</option>
            {roomTypes.map(type => (
              <option key={type.id} value={type.id}>{type.name} ({type.category})</option>
            ))}
          </select>
        </div>

        {/* GESTIÓN DINÁMICA DE CAMAS (Modelo RoomBed) */}
        <div className="border-t pt-4">
          <div className="flex justify-between items-center mb-3">
            <label className="text-xs font-bold text-gray-500 uppercase">Configuración de Camas</label>
            <button 
              type="button" 
              onClick={addBed}
              className="text-xs bg-blue-50 text-blue-600 px-2 py-1 rounded-md font-bold flex items-center gap-1 hover:bg-blue-100"
            >
              <Plus size={14}/> Añadir Cama
            </button>
          </div>
          
          <div className="space-y-2">
            {formData.beds.map((bed, index) => (
              <div key={index} className="flex gap-2 items-center bg-gray-50 p-2 rounded-lg">
                <select 
                  className="flex-1 text-sm p-1 border rounded"
                  value={bed.bedType}
                  onChange={(e) => {
                    const newBeds = [...formData.beds];
                    newBeds[index].bedType = e.target.value;
                    setFormData({...formData, beds: newBeds});
                  }}
                >
                  <option value="SINGLE">Sencilla</option>
                  <option value="DOUBLE">Doble</option>
                  <option value="QUEEN">Queen Size</option>
                  <option value="KING">King Size</option>
                </select>
                <input 
                  className="w-24 text-sm p-1 border rounded"
                  value={bed.label}
                  placeholder="Etiqueta"
                  onChange={(e) => {
                    const newBeds = [...formData.beds];
                    newBeds[index].label = e.target.value;
                    setFormData({...formData, beds: newBeds});
                  }}
                />
                <button type="button" onClick={() => removeBed(index)} className="text-red-400 hover:text-red-600">
                  <Trash2 size={16}/>
                </button>
              </div>
            ))}
          </div>
        </div>

        <button 
          type="submit" 
          className="w-full bg-gray-900 text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-black transition-all"
        >
          <Save size={18}/> Guardar Habitación
        </button>
      </form>
    </div>
  );
};

export default RoomForm;
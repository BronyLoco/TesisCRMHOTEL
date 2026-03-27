// src/views/hotel/config/RoomManagement.jsx
import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Plus, Edit2, Trash2, Loader2, BedDouble } from 'lucide-react';
import { roomService } from '../../../api/hotelApi';
import { useAuth } from '../../../context/AuthContext';
import RoomForm from '../../../components/hotels/RoomForm';

const RoomManagement = () => {
  const { hotelId } = useParams();
  const { user } = useAuth(); // Para obtener el tenantId
  const [rooms, setRooms] = useState([]);
  const [roomTypes, setRoomTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchData = async () => {
    try {
      setLoading(true);
      // En una implementación real, aquí también cargarías los RoomTypes del hotel
      const [resRooms, resRoomTypes] = await Promise.all([
        roomService.getRoomsByHotel(hotelId),
        roomService.getRoomTypes(hotelId)
      ]);
      setRooms(resRooms.data);
      setRoomTypes(resRoomTypes.data); 
    } catch (error) {
      console.error("Error al cargar datos:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [hotelId]);

  const handleCreateRoom = async (payload) => {
    try {
      await roomService.createRoom(payload);
      setIsModalOpen(false);
      fetchData(); // Recargar lista
    } catch (error) {
      alert("Error al crear: " + (error.response?.data?.error || error.message));
    }
  };

  if (loading) return <div className="flex justify-center p-10"><Loader2 className="animate-spin text-blue-600" /></div>;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100">
      <div className="p-6 border-b flex justify-between items-center">
        <div>
          <h3 className="font-black text-gray-800 uppercase tracking-tight">Inventario de Habitaciones</h3>
          <p className="text-xs text-gray-500">Gestiona las unidades físicas y su configuración de camas.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 transition-colors"
        >
          <Plus size={16} /> Nueva Habitación
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-gray-50 text-gray-500 text-[10px] uppercase font-bold tracking-widest">
            <tr>
              <th className="px-6 py-4">Habitación</th>
              <th className="px-6 py-4">Tipo / Piso</th>
              <th className="px-6 py-4">Capacidad</th>
              <th className="px-6 py-4">Estado</th>
              <th className="px-6 py-4 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {rooms.length === 0 ? (
              <tr>
                <td colSpan="5" className="px-6 py-10 text-center text-gray-400 italic">
                  No hay habitaciones configuradas.
                </td>
              </tr>
            ) : (
              rooms.map((room) => (
                <tr key={room.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-gray-100 rounded-lg text-gray-600">
                        <BedDouble size={18} />
                      </div>
                      <span className="font-black text-gray-800 text-lg">{room.number}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm font-bold text-gray-700">{room.RoomType?.name || 'Genérica'}</p>
                    <p className="text-xs text-gray-400">Piso {room.floor || 'N/A'}</p>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm text-gray-600 font-medium">{room.maxOccupancy} Personas</span>
                  </td>
                  <td className="px-6 py-4">
                    <StatusBadge status={room.status} />
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all">
                        <Edit2 size={16}/>
                      </button>
                      <button className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all">
                        <Trash2 size={16}/>
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* MODAL DEL FORMULARIO */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="w-full max-w-lg animate-in fade-in zoom-in duration-200">
            <RoomForm 
              hotelId={hotelId}
              tenantId={user?.tenantId}
              roomTypes={roomTypes} 
              onSubmit={handleCreateRoom}
              onClose={() => setIsModalOpen(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
};

const StatusBadge = ({ status }) => {
  const styles = {
    AVAILABLE: "bg-green-100 text-green-700",
    OCCUPIED: "bg-blue-100 text-blue-700",
    DIRTY: "bg-orange-100 text-orange-700",
    MAINTENANCE: "bg-red-100 text-red-700",
  };
  return (
    <span className={`px-2 py-1 rounded-md text-[10px] font-black uppercase tracking-tighter ${styles[status] || 'bg-gray-100 text-gray-600'}`}>
      {status}
    </span>
  );
};

export default RoomManagement;
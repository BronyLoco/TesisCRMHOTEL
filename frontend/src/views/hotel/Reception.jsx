// src/views/hotel/Reception.jsx
import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { roomService } from '../../api/hotelApi';
import { Bed, CheckCircle, AlertTriangle, Hammer, Loader2, RefreshCw } from 'lucide-react';

const Reception = () => {
  const { hotelId } = useParams();
  const [rooms, setRooms] = useState([]);
  const [summary, setSummary] = useState({ AVAILABLE: 0, OCCUPIED: 0, DIRTY: 0, MAINTENANCE: 0 });
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      setLoading(true);
      console.log(`[RECEPTION] Cargando info para Hotel ID: ${hotelId}`);
      
      // Ejecutamos ambas peticiones en paralelo para ganar velocidad
      const [resSummary, resRooms] = await Promise.all([
        roomService.getSummary(hotelId),
        roomService.getRoomsByHotel(hotelId)
      ]);

      setSummary(resSummary.data);
      setRooms(resRooms.data);
    } catch (error) {
      console.error("Error cargando recepción:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [hotelId]);

  if (loading) return (
    <div className="flex h-64 items-center justify-center">
      <Loader2 className="animate-spin text-blue-600" size={40} />
    </div>
  );

  return (
    <div className="space-y-8">
      {/* Header de la sección */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-black text-gray-800 uppercase tracking-tight">Estado de Planta</h2>
        <button onClick={fetchData} className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-400">
          <RefreshCw size={20} />
        </button>
      </div>

      {/* KPI CARDS (Resumen) */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatusCard icon={<CheckCircle size={20}/>} label="Disponibles" count={summary.AVAILABLE} color="text-green-600" bg="bg-green-50" border="border-green-100" />
        <StatusCard icon={<Bed size={20}/>} label="Ocupadas" count={summary.OCCUPIED} color="text-blue-600" bg="bg-blue-50" border="border-blue-100" />
        <StatusCard icon={<AlertTriangle size={20}/>} label="Limpieza" count={summary.DIRTY} color="text-orange-600" bg="bg-orange-50" border="border-orange-100" />
        <StatusCard icon={<Hammer size={20}/>} label="Mantenimiento" count={summary.MAINTENANCE} color="text-red-600" bg="bg-red-50" border="border-red-100" />
      </div>

      {/* GRID DE HABITACIONES */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {rooms.length === 0 ? (
          <div className="col-span-full py-20 text-center border-2 border-dashed rounded-2xl text-gray-400">
            No hay habitaciones registradas en este hotel.
          </div>
        ) : (
          rooms.map((room) => (
            <RoomCard key={room.id} room={room} />
          ))
        )}
      </div>
    </div>
  );
};

// Sub-componente para los contadores
const StatusCard = ({ icon, label, count, color, bg, border }) => (
  <div className={`${bg} ${border} border p-4 rounded-2xl flex items-center gap-4`}>
    <div className={`${color}`}>{icon}</div>
    <div>
      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{label}</p>
      <p className={`text-2xl font-black ${color}`}>{count || 0}</p>
    </div>
  </div>
);

// Sub-componente para la Habitación Individual
const RoomCard = ({ room }) => {
  const statusStyles = {
    AVAILABLE: "bg-white border-green-200 hover:border-green-500",
    OCCUPIED: "bg-blue-50 border-blue-200 hover:border-blue-500",
    DIRTY: "bg-orange-50 border-orange-200 hover:border-orange-500",
    MAINTENANCE: "bg-red-50 border-red-200 hover:border-red-500",
  };

  const statusColors = {
    AVAILABLE: "text-green-600",
    OCCUPIED: "text-blue-600",
    DIRTY: "text-orange-600",
    MAINTENANCE: "text-red-600",
  };

  return (
    <div className={`${statusStyles[room.status]} border-2 p-4 rounded-xl transition-all cursor-pointer group shadow-sm`}>
      <div className="flex justify-between items-start mb-2">
        <span className="text-xl font-black text-gray-800">{room.number}</span>
        <div className={statusColors[room.status]}>
          <Bed size={16} />
        </div>
      </div>
      <p className="text-[10px] font-bold text-gray-400 uppercase">{room.RoomType?.name || 'Estándar'}</p>
      <div className="mt-3 flex gap-1">
        <div className={`h-1.5 w-full rounded-full bg-gray-200 overflow-hidden`}>
          <div className={`h-full ${room.status === 'AVAILABLE' ? 'bg-green-500' : 'bg-blue-500'} w-full`}></div>
        </div>
      </div>
    </div>
  );
};

export default Reception;
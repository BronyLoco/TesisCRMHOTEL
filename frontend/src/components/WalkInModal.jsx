import React, { useState, useEffect } from 'react';
import { X, Search, CheckCircle, ArrowRight, Loader2, BedDouble, MapPin, CalendarDays } from 'lucide-react';
import { reservationApi } from '../../api/reservationApi';
import { hotelApi } from '../../api/hotelApi'; // Necesitaremos endpoints aquí para RoomTypes y Rooms

const WalkInModal = ({ isOpen, onClose, hotelId, tenantId, onCheckInComplete }) => {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  // --- ESTADOS DE DATOS ---
  const [guest, setGuest] = useState({ id: null, documentId: '', documentType: 'CI', firstName: '', lastName: '' });
  
  const [stay, setStay] = useState({ 
    checkIn: new Date().toISOString().split('T')[0], // Hoy
    checkOut: '', 
    originCountry: '', 
    originCity: '', 
    totalGuests: 1 
  });
  
  const [roomSelection, setRoomSelection] = useState({ 
    roomTypeId: '', 
    roomId: '', 
    pricePerNight: 0 
  });

  // --- ESTADOS DE CATÁLOGOS ---
  const [roomTypes, setRoomTypes] = useState([]);
  const [availableRooms, setAvailableRooms] = useState([]);

  // Cargar RoomTypes al abrir el modal (Paso 3)
  useEffect(() => {
    if (isOpen && step === 3 && roomTypes.length === 0) {
      // Simulación de llamada a tu API: hotelApi.getRoomTypes(hotelId)
      // En tu backend esto busca en rooms_service.RoomType
      setRoomTypes([
        { id: 1, name: 'Standard Sencilla', basePrice: 50.00, capacity: 1 },
        { id: 2, name: 'Doble Deluxe', basePrice: 85.00, capacity: 2 },
        { id: 3, name: 'Suite Presidencial', basePrice: 150.00, capacity: 4 }
      ]);
    }
  }, [isOpen, step, roomTypes.length]);

  // Buscar habitaciones físicas cuando se selecciona un RoomType
  const handleRoomTypeChange = async (typeId) => {
    const selectedType = roomTypes.find(rt => rt.id === parseInt(typeId));
    setRoomSelection({ 
      roomTypeId: typeId, 
      roomId: '', 
      pricePerNight: selectedType ? selectedType.basePrice : 0 
    });

    if (typeId) {
      setLoading(true);
      try {
        // En tu backend esto busca en rooms_service.Room donde status='AVAILABLE' y roomTypeId=X
        // const response = await reservationApi.getAvailableRooms(hotelId, typeId);
        // setAvailableRooms(response.data);
        
        // Data simulada para ver la UI
        setTimeout(() => {
          setAvailableRooms([
            { id: 101, number: '101', floor: '1' },
            { id: 105, number: '105', floor: '1' }
          ]);
          setLoading(false);
        }, 500);
      } catch (error) {
        console.error("Error buscando habitaciones", error);
        setLoading(false);
      }
    } else {
      setAvailableRooms([]);
    }
  };

  if (!isOpen) return null;

  // ... (handleSearchGuest y handleSubmit se mantienen igual que en el código anterior)

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full flex flex-col max-h-[90vh]">
        
        {/* CABECERA */}
        <div className="bg-blue-600 text-white px-6 py-4 flex justify-between items-center rounded-t-2xl">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <CalendarDays size={24} /> Registro Rápido (Walk-In)
          </h2>
          <button onClick={onClose} className="hover:bg-blue-700 p-1 rounded-full transition"><X size={24} /></button>
        </div>

        {/* CUERPO DEL MODAL */}
        <div className="p-8 overflow-y-auto bg-gray-50">
          
          {/* Indicador de Pasos */}
          <div className="flex justify-between items-center mb-8 relative">
            <div className="absolute left-0 top-1/2 w-full h-1 bg-gray-200 -z-10 -translate-y-1/2 rounded"></div>
            <div className={`absolute left-0 top-1/2 h-1 bg-blue-600 -z-10 -translate-y-1/2 rounded transition-all duration-300`} style={{ width: `${(step - 1) * 50}%` }}></div>
            
            {[1, 2, 3].map(num => (
              <div key={num} className={`w-10 h-10 rounded-full flex items-center justify-center font-bold border-4 transition-colors ${step >= num ? 'bg-blue-600 text-white border-blue-100' : 'bg-white text-gray-400 border-gray-200'}`}>
                {num}
              </div>
            ))}
          </div>

          {/* RENDERIZADO DE PASOS */}
          
          {/* PASO 1: HUÉSPED (Ya lo teníamos, lo abrevio visualmente aquí para enfocarnos en el 2 y 3) */}
          {step === 1 && (
             <div className="space-y-5 animate-in fade-in slide-in-from-right-4">
               <h3 className="text-lg font-bold text-gray-800 border-b pb-2">Identificación del Huésped</h3>
               {/* ... (Inputs del paso 1) ... */}
               <div className="flex gap-4">
                  <div className="flex-1">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Documento</label>
                    <input type="text" className="w-full border p-2.5 rounded-lg outline-none focus:ring-2 focus:ring-blue-500" value={guest.documentId} onChange={e => setGuest({...guest, documentId: e.target.value})} />
                  </div>
               </div>
               <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Nombres</label>
                    <input className="w-full border p-2.5 rounded-lg outline-none focus:ring-2 focus:ring-blue-500" value={guest.firstName} onChange={e => setGuest({...guest, firstName: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Apellidos</label>
                    <input className="w-full border p-2.5 rounded-lg outline-none focus:ring-2 focus:ring-blue-500" value={guest.lastName} onChange={e => setGuest({...guest, lastName: e.target.value})} />
                  </div>
               </div>
             </div>
          )}

          {/* PASO 2: ESTANCIA Y ORIGEN (Reservations Service) */}
          {step === 2 && (
            <div className="space-y-5 animate-in fade-in slide-in-from-right-4">
              <h3 className="text-lg font-bold text-gray-800 border-b pb-2">Datos de la Estancia</h3>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Fecha de Check-Out</label>
                  <input 
                    type="date" 
                    min={stay.checkIn} // No puede salir antes de hoy
                    required
                    className="w-full border p-2.5 rounded-lg outline-none focus:ring-2 focus:ring-blue-500" 
                    value={stay.checkOut}
                    onChange={e => setStay({...stay, checkOut: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Total de Personas</label>
                  <input 
                    type="number" 
                    min="1"
                    required
                    className="w-full border p-2.5 rounded-lg outline-none focus:ring-2 focus:ring-blue-500" 
                    value={stay.totalGuests}
                    onChange={e => setStay({...stay, totalGuests: parseInt(e.target.value)})}
                  />
                </div>
              </div>

              <div className="p-4 bg-blue-50 rounded-lg border border-blue-100 mt-4">
                <h4 className="text-sm font-bold text-blue-800 mb-3 flex items-center gap-2"><MapPin size={16}/> Procedencia Policial</h4>
                <div className="grid grid-cols-2 gap-4">
                  <input 
                    placeholder="País de Origen" 
                    className="w-full border p-2.5 rounded-lg outline-none" 
                    value={stay.originCountry}
                    onChange={e => setStay({...stay, originCountry: e.target.value})}
                  />
                  <input 
                    placeholder="Ciudad de Origen" 
                    className="w-full border p-2.5 rounded-lg outline-none" 
                    value={stay.originCity}
                    onChange={e => setStay({...stay, originCity: e.target.value})}
                  />
                </div>
                <p className="text-xs text-blue-600 mt-2">* Estos datos se guardan por visita, no en el perfil global del huésped.</p>
              </div>
            </div>
          )}

          {/* PASO 3: ASIGNACIÓN DE HABITACIÓN (Rooms Service) */}
          {step === 3 && (
            <div className="space-y-5 animate-in fade-in slide-in-from-right-4">
              <h3 className="text-lg font-bold text-gray-800 border-b pb-2">Selección de Habitación</h3>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tipo de Habitación</label>
                <select 
                  className="w-full border p-2.5 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  value={roomSelection.roomTypeId}
                  onChange={(e) => handleRoomTypeChange(e.target.value)}
                >
                  <option value="">-- Seleccione una categoría --</option>
                  {roomTypes.map(type => (
                    <option key={type.id} value={type.id}>
                      {type.name} (Max {type.capacity} pax) - ${type.basePrice}/noche
                    </option>
                  ))}
                </select>
              </div>

              {loading && <div className="text-center py-4 text-blue-600"><Loader2 className="animate-spin mx-auto" size={24} /></div>}

              {/* Selector de Habitación Física (Solo se muestra si hay un Tipo seleccionado) */}
              {!loading && roomSelection.roomTypeId && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Habitación Física Disponible</label>
                  <div className="grid grid-cols-3 gap-3">
                    {availableRooms.length > 0 ? availableRooms.map(room => (
                      <div 
                        key={room.id}
                        onClick={() => setRoomSelection({...roomSelection, roomId: room.id})}
                        className={`p-3 rounded-xl border-2 text-center cursor-pointer transition-all ${
                          roomSelection.roomId === room.id 
                            ? 'border-blue-600 bg-blue-50 text-blue-700 font-bold' 
                            : 'border-gray-200 bg-white hover:border-blue-300'
                        }`}
                      >
                        <BedDouble size={24} className="mx-auto mb-1 opacity-50" />
                        Nº {room.number}
                        <p className="text-xs font-normal text-gray-500">Piso {room.floor}</p>
                      </div>
                    )) : (
                      <div className="col-span-3 text-center p-4 bg-orange-50 text-orange-600 rounded-lg border border-orange-200">
                        No hay habitaciones disponibles de esta categoría para hoy.
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Resumen Final */}
              {roomSelection.roomId && stay.checkOut && (
                <div className="bg-green-50 p-4 rounded-xl border border-green-200 mt-6">
                  <h4 className="font-bold text-green-800 mb-1">Resumen del Check-In</h4>
                  <ul className="text-sm text-green-700 space-y-1">
                    <li>• Habitación: <strong>{availableRooms.find(r => r.id === roomSelection.roomId)?.number}</strong></li>
                    <li>• Noches: <strong>{Math.ceil((new Date(stay.checkOut) - new Date(stay.checkIn)) / (1000 * 60 * 60 * 24))}</strong></li>
                    <li>• Tarifa Base: <strong>${roomSelection.pricePerNight} por noche</strong></li>
                  </ul>
                </div>
              )}

            </div>
          )}
        </div>

        {/* FOOTER - CONTROLES */}
        <div className="bg-white px-6 py-4 border-t flex justify-between rounded-b-2xl">
          <button 
            disabled={step === 1} 
            onClick={() => setStep(step - 1)}
            className="px-6 py-2 border rounded-lg text-gray-700 hover:bg-gray-50 disabled:opacity-30 font-medium transition"
          >
            Atrás
          </button>
          
          {step < 3 ? (
            <button 
              onClick={() => setStep(step + 1)}
              className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg flex items-center gap-2 font-bold transition"
            >
              Continuar <ArrowRight size={18} />
            </button>
          ) : (
            <button 
              // onClick={handleSubmit} -> (Llamada a tu API real)
              onClick={onClose}
              disabled={!roomSelection.roomId || !stay.checkOut}
              className="px-6 py-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-300 text-white font-bold rounded-lg flex items-center gap-2 transition"
            >
              Completar Check-In <CheckCircle size={20} />
            </button>
          )}
        </div>

      </div>
    </div>
  );
};

export default WalkInModal;
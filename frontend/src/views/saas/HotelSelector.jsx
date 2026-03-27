import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { saasApi } from '../../api/saasApi';
import { Building2, Plus, Hotel, ArrowRight, Loader2 } from 'lucide-react';
import CreateHotelModal from '../../components/hotels/CreateHotelModal';

const HotelSelector = () => {
  const [hotels, setHotels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const { user, setCurrentHotel } = useAuth();
  const navigate = useNavigate();

  // 1. CARGA DE HOTELES
  const fetchHotels = async () => {
    if (!user?.tenantId) {
      console.warn("[SAAS-SELECTOR] Esperando tenantId del usuario...");
      return;
    }
    
    try {
      setLoading(true);
      console.log(`[SAAS-API] Solicitando hoteles para tenant: ${user.tenantId}`);
      const response = await saasApi.getMyHotels(user.tenantId);
      setHotels(response.data);
      console.log(`[SAAS-API] ${response.data.length} hoteles cargados.`);
    } catch (error) {
      console.error("[SAAS-API] Error cargando hoteles reales:", error);
      setHotels([]); 
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHotels();
  }, [user]);

  // 2. SELECCIÓN Y NAVEGACIÓN
  const handleSelect = (hotel) => {
    console.log(`[NAVIGATE] Seleccionado: ${hotel.name} (ID: ${hotel.id})`);
    
    // Guardamos en el contexto (importante para que el Header cambie el nombre)
    if (setCurrentHotel) {
      setCurrentHotel(hotel);
    }
    
    // Navegación al dashboard operativo
    navigate(`/hotel/${hotel.id}/reception`);
  };

  // 3. CREACIÓN DE NUEVO HOTEL
  const handleCreateSubmit = async (hotelData) => {
    try {
      const payload = { ...hotelData, tenantId: user.tenantId };
      console.log("[SAAS-API] Enviando nuevo hotel:", payload);
      
      await saasApi.createHotel(payload);
      
      console.log("[SAAS-API] Hotel creado con éxito");
      setIsModalOpen(false);
      fetchHotels(); // Recarga la lista
    } catch (error) {
      console.error("[SAAS-API] Error al crear hotel:", error.response?.data || error.message);
      alert("Error al guardar el hotel. Revisa los logs del servicio.");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <Loader2 className="animate-spin text-blue-600 mb-2 mx-auto" size={40} />
          <p className="text-gray-500 font-medium">Cargando tus hoteles...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6 md:p-12">
      <div className="max-w-6xl mx-auto">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
          <div>
            <h1 className="text-3xl font-black text-gray-900">Mis Hoteles</h1>
            <p className="text-gray-500">Gestiona tus unidades de negocio</p>
          </div>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-200"
          >
            <Plus size={20} /> 
            <span className="font-bold">Registrar Nuevo Hotel</span>
          </button>
        </header>

        {hotels.length === 0 ? (
          <div className="bg-white border-2 border-dashed border-gray-200 rounded-2xl p-20 text-center">
            <Building2 className="mx-auto text-gray-300 mb-4" size={64} />
            <p className="text-gray-500 font-medium">No hay hoteles registrados en este Tenant.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {hotels.map((hotel) => (
              <div 
                key={hotel.id}
                onClick={() => handleSelect(hotel)}
                className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-xl hover:border-blue-300 transition-all cursor-pointer group"
              >
                <div className="flex items-start justify-between mb-6">
                  <div className="p-4 bg-blue-50 text-blue-600 rounded-2xl group-hover:bg-blue-600 group-hover:text-white transition-colors">
                    <Hotel size={28} />
                  </div>
                  <ArrowRight className="text-gray-300 group-hover:text-blue-500 group-hover:translate-x-1 transition-all" />
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-1">{hotel.name}</h3>
                <p className="text-gray-500 text-sm">{hotel.city}, {hotel.country}</p>
                <div className="mt-4 pt-4 border-t border-gray-50 flex items-center text-xs font-bold text-blue-600 uppercase tracking-wider">
                  Entrar al Dashboard
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <CreateHotelModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreateSubmit}
      />
    </div>
  );
};

export default HotelSelector;
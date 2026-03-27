// src/views/hotel/config/StaffManagement.jsx
const StaffManagement = () => (
  <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
    <div className="flex justify-between items-center mb-6">
      <h3 className="font-bold text-gray-800">Equipo de Trabajo</h3>
      <button className="bg-gray-800 text-white px-4 py-2 rounded-lg text-sm font-bold">
        Asignar Recepcionista
      </button>
    </div>
    <p className="text-sm text-gray-500 italic">Lista de usuarios con acceso operativo a este hotel.</p>
  </div>
);

export default StaffManagement;
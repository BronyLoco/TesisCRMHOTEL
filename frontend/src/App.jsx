// src/App.jsx
import { Routes, Route, Navigate } from 'react-router-dom';
import Header from './components/layout/Header'; // Importa el nuevo Header
import Login from './views/auth/Login';
import Register from './views/auth/Register';
import HotelSelector from './views/saas/HotelSelector';
import HotelLayout from './views/hotel/HotelLayout';

import Reception from './views/hotel/Reception';
import CalendarView from './views/hotel/CalendarView';
import ReportsView from './views/hotel/ReportsView';
import AuditLog from './views/hotel/config/AuditLog';
import ConfigLayout from './views/hotel/config/ConfigLayout';
import RoomManagement from './views/hotel/config/RoomManagement';
import StaffManagement from './views/hotel/config/StaffManagement';
function App() {
  return (
    <Routes>
      {/* Rutas Públicas: Sin Header */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      
      {/* Rutas Privadas: Con Header */}
      <Route 
        path="/select-hotel" 
        element={
          <>
            <Header />
            <HotelSelector />
          </>
        } 
      />

      <Route path="/hotel/:hotelId" element={<HotelLayout />}>
        <Route index element={<Navigate to="reception" />} />
        <Route path="reception" element={<Reception />} />
        <Route path="calendar" element={<CalendarView />} /> {/* Deberás crear este */}
        <Route path="reports" element={<ReportsView />} />   {/* Deberás crear este */}
        <Route path="config" element={<ConfigLayout />}>
          <Route index element={<Navigate to="rooms" />} />
          <Route path="rooms" element={<RoomManagement />} />
          <Route path="staff" element={<StaffManagement />} />
          <Route path="audit" element={<AuditLog />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/login" />} />
    </Routes>
  );
}

export default App;
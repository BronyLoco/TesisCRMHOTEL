import axios from 'axios';

const api = axios.create({
    // IMPORTANTE: Apuntamos al puerto 8080 del GATEWAY (Nginx)
    baseURL: 'http://localhost:8080/api/', 
    timeout: 8000,
    headers: {
        'Content-Type': 'application/json'
    }
});

// Interceptor para manejar errores globales (útil para la defensa de tesis)
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401 && !error.config.url.includes('/api/tenants')) {
            console.error('Sesión expirada o no autorizada');
            // Aquí podrías redirigir al login
        }
        return Promise.reject(error);
    }
);

export default api;
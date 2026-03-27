import api from './axiosConfig';

export const authApi = {
    /**
     * Inicia sesión y retorna el JWT + datos del usuario
     * @param {Object} credentials - { email, password }
     */
    login: async (credentials) => {
        const fullUrl = api.getUri() + 'auth/login';
        console.log(' [AUTH-API] URL completa de login:', fullUrl);
        console.log(' [AUTH-API] Iniciando login con:', {
            url: fullUrl,
            email: credentials.email,
            password: '[HIDDEN]'
        });

        try {
            const response = await api.post('/auth/login/', credentials);
            
            console.log(' [AUTH-API] Respuesta del backend:', {
                status: response.status,
                data: response.data,
                hasToken: !!response.data.token,
                user: response.data.user
            });

            // Si el backend retorna el token, lo guardamos de una vez
            if (response.data.token) {
                console.log(' [AUTH-API] Guardando token en localStorage y axios headers');
                localStorage.setItem('token', response.data.token);
                // Opcional: Configurar el header global de Axios de inmediato
                api.defaults.headers.common['Authorization'] = `Bearer ${response.data.token}`;
            }
            return response.data;
        } catch (error) {
            console.error(' [AUTH-API] Error en login:', {
                message: error.message,
                response: error.response?.data,
                status: error.response?.status,
                config: error.config
            });
            throw error;
        }
    },

    /**
     * Registra un nuevo usuario (Dueño de Hoteles / SaaS Admin)
     */
    register: (userData) => {
        console.log(' [AUTH-API] Iniciando registro con:', {
            url: api.getUri() + 'auth/register',
            userData
        });

        try {
            const response = api.post('/auth/register', userData);
            console.log(' [AUTH-API] Respuesta del backend:', {
                status: response.status,
                data: response.data
            });
            return response;
        } catch (error) {
            console.error(' [AUTH-API] Error en registro:', {
                message: error.message,
                response: error.response?.data,
                status: error.response?.status,
                config: error.config
            });
            throw error;
        }
    },

    /**
     * Valida el token actual y recupera el perfil del usuario
     * Útil para cuando el usuario refresca la página (F5)
     */
    verifyToken: () => api.get('/auth/verify'),

    /**
     * Limpia la sesión
     */
    logout: () => {
        localStorage.removeItem('token');
    }
};
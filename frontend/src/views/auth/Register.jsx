import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CreditCard, Building, User, CheckCircle, ArrowRight, AlertCircle, Loader2 } from 'lucide-react';
import { saasApi } from '../../api/saasApi';

const Register = () => {
    const navigate = useNavigate();
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [plans, setPlans] = useState([]);
    const [errors, setErrors] = useState({});

    // Estructura de datos alineada con User.js y Tenant.js
    const [formData, setFormData] = useState({
        // Datos para User.js (modelo completo)
        fullName: '', 
        email: '', 
        password: '',
        username: '', // Requerido por User.js
        tenantId: '', // Requerido por User.js (será el ID del tenant creado)
        role: 'ADMIN', // Por defecto para el creador
        isActive: true, // Por defecto activo
        
        // Datos para Tenant.js
        companyName: '', 
        planId: '',
        
        // Datos de Pago (Simulados)
        cardNumber: '', expDate: '', cvc: ''
    });

    // 1. Cargar planes reales desde el Microservicio
    useEffect(() => {
        const fetchPlans = async () => {
            try {
                const response = await saasApi.getPublicPlans();
                // Filtramos solo los activos por seguridad
                console.log("Datos recibidos:", response.data);
                setPlans(response.data.filter(p => p.isActive));
            } catch (err) {
                console.error("Error cargando planes:", err);
                setErrors({ server: "No se pudieron cargar los planes de suscripción." });
            }
        };
        fetchPlans();
    }, []);

    const validateStep = () => {
        let newErrors = {};
        if (step === 1) {
            if (!formData.fullName.trim()) newErrors.fullName = "El nombre es obligatorio.";
            if (!formData.username.trim()) newErrors.username = "El nombre de usuario es obligatorio.";
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) newErrors.email = "Email inválido.";
            if (formData.password.length < 6) newErrors.password = "Mínimo 6 caracteres.";
        }
        if (step === 2) {
            if (formData.companyName.length < 3) newErrors.companyName = "Nombre de empresa muy corto.";
            if (!formData.planId) newErrors.plan = "Selecciona un plan.";
        }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const nextStep = () => { if (validateStep()) setStep(prev => prev + 1); };
    const prevStep = () => setStep(prev => prev - 1);

    // 2. Envío de datos al Microservicio
    const handleSubmit = async () => {
        setLoading(true);
        try {
            console.log('📋 [FRONTEND] Formulario completo:', { 
                formData, 
                selectedPlan: selectedPlan ? { id: selectedPlan.id, name: selectedPlan.name } : null 
            });

            // Estructuramos el payload para el controlador de registro completo
            const registrationPayload = {
                userData: {
                    fullName: formData.fullName,
                    email: formData.email,
                    password: formData.password,
                    username: formData.username,
                    role: formData.role, // 'ADMIN' por defecto
                    isActive: formData.isActive, // true por defecto
                    // tenantId se asignará después de crear el tenant
                    // lastLoginAt, resetPasswordToken, resetPasswordExpires se manejan en el backend
                },
                tenantData: {
                    companyName: formData.companyName,
                    planId: selectedPlan?.id
                }
            };

            console.log('📤 [FRONTEND] Enviando payload:', {
                userData: { ...registrationPayload.userData, password: '[HIDDEN]' },
                tenantData: registrationPayload.tenantData
            });

            const response = await saasApi.registerTenant(registrationPayload);
            
            console.log('📡 [FRONTEND] Respuesta del backend:', {
                status: response.status,
                data: response.data,
                headers: response.headers
            });
            
            if (response.status === 201 || response.status === 200) {
                console.log("✅ Registro exitoso");
                setStep(4); // Movemos al paso de éxito
            } else {
                console.error('❌ [FRONTEND] Respuesta inesperada:', {
                    status: response.status,
                    data: response.data
                });
            }
        } catch (err) {
            console.error('ERROR COMPLETO DEL REGISTRO:', {
                message: err.message,
                response: err.response?.data,
                status: err.response?.status,
                config: err.config
            });
            
            const msg = err.response?.data?.error || "Error al procesar el registro.";
            setErrors({ server: msg });
        } finally {
            setLoading(false);
        }
    };

    const selectedPlan = plans.find(p => p.id === parseInt(formData.planId));

    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
            <div className="bg-white max-w-4xl w-full rounded-2xl shadow-2xl overflow-hidden flex flex-col md:flex-row">
                
                {/* Lateral Izquierdo */}
                <div className="bg-blue-700 md:w-1/3 p-8 text-white flex flex-col justify-between">
                    <div>
                        <h2 className="text-2xl font-bold mb-8">SaaS Hotelero</h2>
                        <ul className="space-y-6">
                            <StepItem icon={<User size={20}/>} label="Administrador" active={step >= 1} />
                            <StepItem icon={<Building size={20}/>} label="Empresa" active={step >= 2} />
                            <StepItem icon={<CreditCard size={20}/>} label="Suscripción" active={step >= 3} />
                        </ul>
                    </div>
                </div>

                {/* Contenido Principal */}
                <div className="md:w-2/3 p-10">
                    {errors.server && (
                        <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-4 flex items-center gap-2 border border-red-200 text-sm">
                            <AlertCircle size={16}/> {errors.server}
                        </div>
                    )}

                    {step === 1 && (
                        <div className="animate-in slide-in-from-right-4">
                            <h3 className="text-2xl font-bold mb-1">Crea tu cuenta</h3>
                            <p className="text-slate-500 mb-6">Datos del administrador global.</p>
                            
                            <div className="grid grid-cols-2 gap-4">
                                <Input label="Nombre completo" value={formData.fullName} error={errors.fullName}
                                    onChange={v => setFormData({...formData, fullName: v})} />
                                <Input label="Username" value={formData.username} error={errors.username}
                                    onChange={v => setFormData({...formData, username: v})} />
                            </div>
                            
                            <Input label="Email profesional" type="email" value={formData.email} error={errors.email}
                                onChange={v => setFormData({...formData, email: v})} />
                            
                            <Input label="Contraseña" type="password" value={formData.password} error={errors.password}
                                onChange={v => setFormData({...formData, password: v})} />

                            <button onClick={nextStep} className="w-full bg-blue-600 text-white py-3 rounded-xl font-bold mt-6 flex items-center justify-center gap-2">
                                Configurar Empresa <ArrowRight size={18}/>
                            </button>
                        </div>
                    )}

                    {step === 2 && (
                        <div className="animate-in slide-in-from-right-4">
                            <h3 className="text-2xl font-bold mb-6">Tu Cadena Hotelera</h3>
                            
                            <Input label="Nombre de la Empresa" value={formData.companyName} error={errors.companyName}
                                onChange={v => setFormData({...formData, companyName: v})} />

                            <div className="mt-4">
                                <label className="block text-sm font-bold text-slate-700 mb-2">Selecciona un Plan</label>
                                <div className="space-y-3">
                                    {plans.map(plan => (
                                        <div 
                                            key={plan.id}
                                            onClick={() => setFormData({...formData, planId: plan.id})}
                                            className={`p-4 border-2 rounded-xl cursor-pointer transition-all ${formData.planId === plan.id ? 'border-blue-600 bg-blue-50' : 'border-slate-100'}`}
                                        >
                                            <div className="flex justify-between items-center">
                                                <span className="font-bold">{plan.name}</span>
                                                <span className="text-blue-600 font-black">{plan.currency} {plan.price}</span>
                                            </div>
                                            <p className="text-xs text-slate-500">Límite: {plan.maxHotels} hotel(es) / {plan.maxRooms} habitaciones.</p>
                                        </div>
                                    ))}
                                </div>
                                {errors.plan && <p className="text-red-500 text-xs mt-1">{errors.plan}</p>}
                            </div>

                            <div className="flex gap-3 mt-8">
                                <button onClick={prevStep} className="w-1/3 border-2 py-3 rounded-xl font-bold">Atrás</button>
                                <button onClick={nextStep} className="w-2/3 bg-blue-600 text-white py-3 rounded-xl font-bold">Continuar</button>
                            </div>
                        </div>
                    )}

                    {step === 3 && (
                        <div className="animate-in slide-in-from-right-4">
                            <h3 className="text-2xl font-bold mb-6">Confirmación</h3>
                            <div className="bg-slate-50 p-6 rounded-2xl mb-6 border border-slate-100">
                                <div className="flex justify-between mb-2">
                                    <span className="text-slate-600">Empresa:</span>
                                    <span className="font-bold">{formData.companyName}</span>
                                </div>
                                <div className="flex justify-between mb-4">
                                    <span className="text-slate-600">Plan:</span>
                                    <span className="font-bold text-blue-700">{selectedPlan?.name}</span>
                                </div>
                                <div className="border-t pt-4 flex justify-between text-xl font-black">
                                    <span>Total:</span>
                                    <span>{selectedPlan?.currency} {selectedPlan?.price}</span>
                                </div>
                            </div>

                            <button 
                                onClick={handleSubmit} 
                                disabled={loading}
                                className="w-full bg-green-600 text-white py-4 rounded-2xl font-black text-lg flex items-center justify-center gap-3 shadow-lg"
                            >
                                {loading ? <Loader2 className="animate-spin" /> : "Finalizar Registro"}
                            </button>
                            <button onClick={prevStep} className="w-full mt-4 text-slate-400 text-sm">Cambiar datos</button>
                        </div>
                    )}

                    {step === 4 && (
                        <div className="text-center animate-in zoom-in h-full flex flex-col justify-center">
                            <CheckCircle size={60} className="text-green-500 mx-auto mb-4" />
                            <h3 className="text-3xl font-black mb-2">¡Bienvenido!</h3>
                            <p className="text-slate-500 mb-8">Tu infraestructura SaaS está lista. Hemos creado tu usuario administrador y tu empresa.</p>
                            <button onClick={() => navigate('/login')} className="bg-blue-600 text-white px-10 py-4 rounded-2xl font-bold shadow-xl">
                                Ir al Login
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
const StepItem = ({ icon, label, active }) => (
    <li className={`flex items-center gap-4 transition-all duration-500 ${active ? 'text-white translate-x-2' : 'text-blue-300 opacity-50'}`}>
        <div className={`p-2 rounded-lg ${active ? 'bg-blue-500' : 'bg-transparent'}`}>{icon}</div>
        <span className="font-bold">{label}</span>
    </li>
);

const Input = ({ label, type = "text", value, onChange, error }) => (
    <div className="mb-4">
        <label className="block text-sm font-bold text-slate-700 mb-1">{label}</label>
        <input 
            type={type}
            className={`w-full border-2 p-3 rounded-xl outline-none transition-all ${error ? 'border-red-500 bg-red-50 text-red-900' : 'border-slate-100 focus:border-blue-500 focus:ring-4 focus:ring-blue-50'}`}
            value={value}
            onChange={e => onChange(e.target.value)}
        />
        {error && <p className="text-red-500 text-xs mt-1 font-bold">{error}</p>}
    </div>
);

export default Register;

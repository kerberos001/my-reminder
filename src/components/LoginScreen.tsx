import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Mail, Lock, Fingerprint, Eye, EyeOff, Loader2, LogIn } from 'lucide-react';
import { useMutation } from '@apollo/client/react';
import { LOGIN_MUTATION } from '../graphql/auth';
import { useAuthStore } from '../store/useAuthStore';

import './LoginScreen.sass';

// --- INTERFACES DE TYPESCRIPT (Contrato con el Backend) ---

interface Props {
  onLoginSuccess: () => void;
  onGoToRegister: () => void;
}

interface LoginResponse {
  login: {
    token: string;
    status: 'NONE' | 'PENDING' | 'APPROVED' | 'ADMIN';
    groupName: string;
    user: {
      id: string;
      firstName: string;
      email: string;
    };
  };
}

interface LoginVariables {
  email: string;
  password: string;
}

export const LoginScreen = ({ onLoginSuccess, onGoToRegister }: Props) => {
  const { setSession, biometricsEnabled } = useAuthStore();
  
  // Estados del formulario
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  
  // Estado de la simulación biométrica
  const [biometricStatus, setBiometricStatus] = useState<'idle' | 'scanning' | 'success' | 'error'>('idle');

  // --- HOOK DE APOLLO (Lógica Real) ---
  const [login, { loading }] = useMutation<LoginResponse, LoginVariables>(LOGIN_MUTATION, {
    onCompleted: (data) => {
      const { token, status, groupName } = data.login;
      
      // Guardamos la sesión en el Store y en LocalStorage para el Middleware
      setSession(token, status, groupName); 
      localStorage.setItem('token', token);
      
      onLoginSuccess();
    },
    onError: (error) => {
      // Manejo de errores de GraphQL/Red
      alert(`Error de acceso: ${error.message}`);
    }
  });

  // --- FLUJO BIOMÉTRICO (Simulado) ---
  useEffect(() => {
    if (biometricsEnabled) {
      handleBiometricLogin();
    }
  }, [biometricsEnabled]);

  const handleBiometricLogin = async () => {
    setBiometricStatus('scanning');
    
    // Simulación de delay de hardware
    setTimeout(() => {
      setBiometricStatus('success');
      // En un flujo real, aquí llamarías a una mutación específica de biometría
      setTimeout(onLoginSuccess, 500);
    }, 2000);
  };

  // --- FLUJO MANUAL ---
  const handleManualLogin = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!email || !password || loading) return;

    // Ejecutamos la mutación de Apollo
    login({ variables: { email, password } });
  };

  return (
    <div className="min-h-screen bg-app-bg p-6 flex flex-col justify-center">
      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md mx-auto w-full space-y-12"
      >
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="bg-app-primary/15 w-16 h-16 rounded-3xl flex items-center justify-center mx-auto mb-4 border border-app-primary/20 shadow-inner">
            <LogIn className="text-app-primary" size={32} />
          </div>
          <h1 className="text-3xl font-black text-slate-950 tracking-tight leading-tight">Vuelve a Entrar</h1>
          <p className="text-slate-600 text-base max-w-sm mx-auto">
            Inicia sesión para ver tus recordatorios
          </p>
        </div>

        {/* SECCIÓN BIOMÉTRICA */}
        {biometricsEnabled && (
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={handleBiometricLogin}
            disabled={biometricStatus === 'scanning' || loading}
            className={`w-full p-8 rounded-[36px] border-2 flex flex-col items-center gap-4 transition-all duration-300 ${
              biometricStatus === 'scanning' ? 'bg-slate-100 border-slate-200' : 
              biometricStatus === 'error' ? 'bg-red-50 border-red-200 text-red-700' :
              'bg-white border-slate-100 shadow-sm hover:border-slate-200 text-slate-900 cursor-pointer'
            }`}
          >
            {biometricStatus === 'scanning' ? (
              <Loader2 className="animate-spin text-app-primary" size={48} />
            ) : (
              <Fingerprint className={biometricStatus === 'error' ? 'text-red-500' : 'text-app-primary'} size={48} />
            )}
            <span className="font-bold text-lg text-slate-900">
              {biometricStatus === 'scanning' ? 'Escaneando Huella...' : 
               biometricStatus === 'error' ? 'Error. Intenta de nuevo.' : 
               'Ingresar con Biometría'}
            </span>
          </motion.button>
        )}

        {/* Separador */}
        {biometricsEnabled && (
          <div className="relative flex items-center py-2 px-6">
            <div className="flex-grow border-t border-slate-200"></div>
            <span className="flex-shrink mx-4 text-xs font-bold text-slate-400 uppercase tracking-widest">o usa tu clave</span>
            <div className="flex-grow border-t border-slate-200"></div>
          </div>
        )}

        {/* FORMULARIO MANUAL */}
        <form onSubmit={handleManualLogin} className="space-y-8">
          <div className="bg-white p-7 rounded-[36px] shadow-sm border border-slate-100 space-y-6">
            <InputGroup 
              icon={Mail} 
              label="Mail" 
              value={email} 
              onChange={setEmail} 
              placeholder="juan.perez@mail.com" 
              required 
              type="email" 
            />
            
            <div className="relative">
              <InputGroup 
                icon={Lock} 
                label="Contraseña" 
                value={password} 
                onChange={setPassword} 
                placeholder="••••••••" 
                required 
                type={showPassword ? 'text' : 'password'} 
              />
              <button 
                type="button" 
                onClick={() => setShowPassword(!showPassword)} 
                className="absolute right-4 top-1/2 -translate-y-1/2 p-2 text-slate-400 rounded-full mt-2 hover:bg-slate-100/50 transition"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className={`login-submit-button ${loading ? 'opacity-70 cursor-not-allowed' : ''}`}
          >
            {loading ? (
              <>
                Iniciando...
                <Loader2 className="animate-spin" size={20} />
              </>
            ) : (
              <>
                Iniciar Sesión
                <LogIn size={20} />
              </>
            )}
          </button>
        </form>

        {/* Sección de Registro */}
        <div className="text-center pt-10 border-t border-slate-100 mx-6">
          <p className="text-slate-600">¿No tienes cuenta?</p>
          <button 
            type="button"
            onClick={onGoToRegister}
            className="text-app-primary font-bold text-lg hover:underline mt-2 transition active:scale-95 cursor-pointer"
          >
            Regístrate para Colaborar
          </button>
        </div>
      </motion.div>
    </div>
  );
};

// --- SUB-COMPONENTE REUTILIZABLE ---

interface InputProps {
  icon: React.ElementType;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  type?: string;
  required?: boolean;
}

const InputGroup = ({ icon: Icon, label, value, onChange, placeholder, type = 'text', required }: InputProps) => (
  <div>
    <label className="text-xs font-medium text-slate-500 mb-1.5 block tabular-nums">{label}</label>
    <div className="relative">
      <Icon className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
      <input 
        type={type} 
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        required={required}
        className="w-full p-4.5 pl-13 bg-slate-50 rounded-2xl border border-slate-100 text-lg shadow-inner focus:ring-2 focus:ring-app-primary/20 focus:border-app-primary outline-none transition duration-150"
      />
    </div>
  </div>
);
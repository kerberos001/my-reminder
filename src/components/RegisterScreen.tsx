import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Mail, Lock, Users, ArrowRight, Eye, EyeOff, ShieldCheck, Loader2 } from 'lucide-react';
import { useMutation } from '@apollo/client/react';
import { REGISTER_MUTATION } from '../graphql/auth';
import { useAuthStore } from '../store/useAuthStore';

import './RegisterScreen.sass'

interface Props {
  onRegisterSuccess: () => void;
  onGoToLogin: () => void;
}
// --- Añade esto justo arriba de InputGroup ---
interface InputProps {
  icon: React.ElementType;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  type?: string;
  required?: boolean;
}

// --- Interfaces para TypeScript ---
interface RegisterResponse {
  register: {
    token: string;
    status: 'NONE' | 'PENDING' | 'APPROVED' | 'ADMIN'; 
    groupName: string;
    user: {
      id: string;
      firstName: string;
    };
  };
}

interface RegisterVariables {
  input: {
    firstName: string;
    lastName?: string;
    email: string;
    password: string;
    createGroupName?: string | null;
    joinGroupName?: string | null;
  };
}

export const RegisterScreen = ({ onRegisterSuccess, onGoToLogin }: Props) => {
  const { setSession } = useAuthStore();
  
  // Estados del formulario
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [groupName, setGroupName] = useState('');
  
  // Estados de UI
  const [showPassword, setShowPassword] = useState(false);
  const [joinExistingGroup, setJoinExistingGroup] = useState(true);

  // --- Mutación de Apollo ---
  const [register, { loading }] = useMutation<RegisterResponse, RegisterVariables>(REGISTER_MUTATION, {
    onCompleted: (data) => {
      const { token, status, groupName } = data.register;
      setSession(token, status, groupName);
      localStorage.setItem('token', token);
      onRegisterSuccess();
    },
    onError: (error) => {
      alert(`Error: ${error.message}`);
    }
  });

  const handleRegister = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault(); 

    if (!firstName || !email || !password || !groupName) {
      alert("Por favor rellena los campos obligatorios.");
      return;
    }

    register({
      variables: {
        input: {
          firstName,
          lastName,
          email,
          password,
          joinGroupName: joinExistingGroup ? groupName : null,
          createGroupName: !joinExistingGroup ? groupName : null,
        }
      }
    });
  };

  return (
    <div className="min-h-screen bg-app-bg p-6 flex flex-col justify-center">
      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-lg mx-auto w-full space-y-9"
      >
        {/* Header */}
        <div className="text-center space-y-3">
          <div className="bg-app-accent/20 w-16 h-16 rounded-3xl flex items-center justify-center mx-auto mb-4 border border-app-accent/30 shadow-inner">
            <ShieldCheck className="text-app-accent" size={32} />
          </div>
          <h1 className="text-3xl font-black text-slate-950 tracking-tight">Crea tu Cuenta</h1>
          <p className="text-slate-600 text-base leading-relaxed max-w-sm mx-auto">
            Tus recordatorios, solos o en grupo, con sincronización diferida.
          </p>
        </div>

        <form onSubmit={handleRegister} className="space-y-7">
          {/* Bento Card 1: Identidad */}
          <div className="bg-white p-6 rounded-[32px] shadow-sm border border-slate-100 space-y-5">
            <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Datos Personales</h2>
            <div className="grid grid-cols-2 gap-4">
              <InputGroup icon={User} label="Nombre" value={firstName} onChange={setFirstName} placeholder="Juan" required />
              <InputGroup icon={User} label="Apellido" value={lastName} onChange={setLastName} placeholder="Pérez" />
            </div>
            <InputGroup icon={Mail} label="Mail" value={email} onChange={setEmail} placeholder="juan.perez@mail.com" required type="email" />
          </div>

          {/* Bento Card 2: Seguridad */}
          <div className="bg-white p-6 rounded-[32px] shadow-sm border border-slate-100 space-y-5">
            <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Seguridad</h2>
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
                className="absolute right-4 top-1/2 -translate-y-1/2 p-2 text-slate-400 hover:text-slate-600 rounded-full mt-2"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          {/* Bento Card 3: Grupo */}
          <div className="bg-white p-6 rounded-[32px] shadow-sm border border-slate-100 space-y-5">
            <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Configuración de Grupo</h2>
            <InputGroup icon={Users} label="Nombre del Grupo" value={groupName} onChange={setGroupName} placeholder="Ej. Hogar, Oficina" required />
            
            <div className="flex justify-between items-center bg-slate-50 p-4 rounded-2xl border border-slate-100">
              <label className="text-slate-600 font-medium text-sm">¿Ya existe este grupo?</label>
              <button
                type="button"
                onClick={() => setJoinExistingGroup(!joinExistingGroup)}
                className={`relative inline-flex h-8 w-14 items-center rounded-full transition-colors ${joinExistingGroup ? 'bg-app-primary' : 'bg-slate-200'}`}
              >
                <span className={`inline-block h-6 w-6 transform rounded-full bg-white transition-transform ${joinExistingGroup ? 'translate-x-7' : 'translate-x-1'}`} />
              </button>
            </div>
            <p className="text-[10px] text-slate-400 px-1 italic">
              {joinExistingGroup 
                ? "* Enviaremos una solicitud al administrador del grupo." 
                : "* Tú serás el administrador de este nuevo grupo."}
            </p>
          </div>

          <div className="space-y-4 pt-4">
            <button 
              type="submit" 
              disabled={loading}
              className="create-submit-button" 
            >
              {loading ? (
                <>Procesando... <Loader2 className="animate-spin" size={20} /></>
              ) : (
                <>
                  {joinExistingGroup ? 'Unirme al Grupo' : 'Crear Nuevo Grupo'}
                  <ArrowRight size={20} />
                </>
              )}
            </button>
          </div>
        </form>

        <div className="text-center pt-6">
          <p className="text-slate-600">¿Ya tienes cuenta?</p>
          <button onClick={onGoToLogin} className="text-app-primary font-bold text-lg hover:underline mt-1">
            Inicia Sesión Aquí
          </button>
        </div>
      </motion.div>
    </div>
  );
};

const InputGroup = ({ icon: Icon, label, value, onChange, placeholder, type = 'text', required }: InputProps) => (
  <div>
    <label className="text-xs font-medium text-slate-500 mb-1.5 block">{label}</label>
    <div className="relative">
      <Icon className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
      <input 
        type={type} 
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        required={required}
        className="w-full p-4.5 pl-13 bg-slate-50 rounded-2xl border border-slate-100 text-lg shadow-inner focus:ring-2 focus:ring-app-primary/20 focus:border-app-primary outline-none transition"
      />
    </div>
  </div>
);
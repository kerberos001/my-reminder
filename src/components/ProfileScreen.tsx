import React from 'react';
import { motion } from 'framer-motion';
import { useQuery, useMutation } from '@apollo/client/react';
import { GET_ME, UPDATE_BIOMETRICS } from '../graphql/user';
import { useAuthStore } from '../store/useAuthStore';
import { 
  User, Mail, Shield, Fingerprint, LogOut, 
  ChevronRight, Users, Calendar, Loader2 
} from 'lucide-react';

interface UserProfile {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  status: 'NONE' | 'PENDING' | 'APPROVED' | 'ADMIN'; // Usamos los mismos tipos del Store
  groupName: string | null;
  biometricsEnabled: boolean;
  createdAt: string;
}

interface GetMeData {
  me: UserProfile;
}


export const ProfileScreen = () => {
  const { logout, biometricsEnabled, setBiometrics } = useAuthStore();
  
  // 1. Traer datos del servidor
  const { data, loading, error } = useQuery<GetMeData>(GET_ME);

  // 2. Mutación para biometría
  const [updateBio] = useMutation(UPDATE_BIOMETRICS);

  const handleToggleBiometrics = async () => {
    const newValue = !biometricsEnabled;
    try {
      await updateBio({ variables: { enabled: newValue } });
      setBiometrics(newValue);
    } catch (e) {
      alert("No se pudo actualizar la biometría");
    }
  };

  if (loading) return <div className="p-20 text-center">Cargando perfil...</div>;
  if (error) return <div className="p-20 text-red-500">Error: {error.message}</div>;

  const user = data?.me;

  return (
    <div className="min-h-screen bg-app-bg p-6 pb-32">
      <header className="mb-10 pt-8 text-center">
        <div className="relative inline-block">
          <div className="w-24 h-24 bg-gradient-to-tr from-app-primary to-indigo-400 rounded-[32px] flex items-center justify-center shadow-xl mb-4 mx-auto">
            <span className="text-3xl font-black text-white uppercase">
              {user?.firstName?.charAt(0)}
            </span>
          </div>
          <div className="absolute -bottom-1 -right-1 bg-white p-2 rounded-2xl shadow-lg border border-slate-100">
            <Shield className="text-emerald-500" size={18} />
          </div>
        </div>
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">
          {user?.firstName} {user?.lastName}
        </h1>
        <p className="text-slate-500 font-medium">{user?.email}</p>
      </header>

      <div className="max-w-md mx-auto space-y-4">
        {/* Bento Card: Información de Grupo */}
        <motion.div 
          whileHover={{ y: -2 }}
          className="bg-white p-5 rounded-[32px] border border-slate-100 shadow-sm flex items-center gap-4"
        >
          <div className="p-3 bg-indigo-50 text-indigo-500 rounded-2xl">
            <Users size={24} />
          </div>
          <div className="flex-grow">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Grupo Actual</p>
            <p className="font-bold text-slate-900">{user?.groupName || 'Sin Grupo'}</p>
          </div>
          <div className="px-3 py-1 bg-slate-100 rounded-full text-[10px] font-black text-slate-500 uppercase">
            {user?.status}
          </div>
        </motion.div>

        {/* Bento Card: Seguridad y Biometría */}
        <div className="bg-white p-6 rounded-[32px] border border-slate-100 shadow-sm space-y-6">
          <h2 className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Seguridad</h2>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-app-primary/10 text-app-primary rounded-2xl">
                <Fingerprint size={24} />
              </div>
              <div>
                <p className="font-bold text-slate-900">Acceso Biométrico</p>
                <p className="text-xs text-slate-500">Usar FaceID o Huella</p>
              </div>
            </div>
            <button
              onClick={handleToggleBiometrics}
              className={`relative inline-flex h-8 w-14 items-center rounded-full transition-colors ${biometricsEnabled ? 'bg-app-primary' : 'bg-slate-200'}`}
            >
              <span className={`inline-block h-6 w-6 transform rounded-full bg-white transition-transform ${biometricsEnabled ? 'translate-x-7' : 'translate-x-1'}`} />
            </button>
          </div>
        </div>

        {/* Bento Card: Detalles de Cuenta */}
        <div className="bg-white p-6 rounded-[32px] border border-slate-100 shadow-sm space-y-5">
           <div className="flex items-center gap-4 text-slate-600">
             <Calendar size={20} className="text-slate-400" />
             <span className="text-sm font-medium">
                Miembro desde {new Date(user?.createdAt || "").getFullYear() || "---"}
                </span>
           </div>
        </div>

        {/* Botón Cerrar Sesión */}
        <button 
          onClick={() => {
            if(window.confirm("¿Cerrar sesión?")) {
              logout();
              localStorage.removeItem('token');
              window.location.reload();
            }
          }}
          className="w-full p-5 bg-red-50 text-red-600 rounded-[28px] font-bold flex items-center justify-center gap-3 active:scale-[0.98] transition mt-8 border border-red-100"
        >
          <LogOut size={22} />
          Cerrar Sesión
        </button>
      </div>
    </div>
  );
};
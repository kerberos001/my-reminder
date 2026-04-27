import React, { useEffect, useState } from 'react';
import { useAuthStore } from './store/useAuthStore';
import { RegisterScreen } from './components/RegisterScreen';
import { LoginScreen } from './components/LoginScreen';
import { ReminderList } from './components/ReminderList';
import { ProfileScreen } from './components/ProfileScreen'; // 1. Importamos el Perfil
import { LayoutGrid, User } from 'lucide-react'; // 2. Iconos para la navegación
import { motion, AnimatePresence } from 'framer-motion';

export const App = () => {
  const { isAuthenticated, logout } = useAuthStore();
  
  // Navegación de Auth
  const [authView, setAuthView] = useState<'register' | 'login'>('login');
  // Navegación de App (Nueva)
  const [currentTab, setCurrentTab] = useState<'list' | 'profile'>('list');
  const [checkSession, setCheckSession] = useState(false);

  useEffect(() => {
    if (!isAuthenticated()) {
      logout();
    }
    setCheckSession(true);
  }, [isAuthenticated, logout]);

  if (!checkSession) return null;

  // --- FLUJO AUTENTICADO (App Principal) ---
  if (isAuthenticated()) {
    return (
      <div className="min-h-screen bg-app-bg">
        {/* Renderizado dinámico de la pestaña activa */}
        <main className="pb-24">
          <AnimatePresence mode="wait">
            {currentTab === 'list' ? (
              <motion.div 
                key="list" 
                initial={{ opacity: 0, x: -10 }} 
                animate={{ opacity: 1, x: 0 }} 
                exit={{ opacity: 0, x: 10 }}
              >
                <ReminderList />
              </motion.div>
            ) : (
              <motion.div 
                key="profile" 
                initial={{ opacity: 0, x: 10 }} 
                animate={{ opacity: 1, x: 0 }} 
                exit={{ opacity: 0, x: -10 }}
              >
                <ProfileScreen />
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        {/* BARRA DE NAVEGACIÓN BENTO (Flotante y elegante) */}
        <nav className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[90%] max-w-sm z-50">
          <div className="bg-white/80 backdrop-blur-2xl border border-white/20 rounded-[32px] p-2 shadow-2xl flex items-center justify-between">
            
            {/* Botón Inicio */}
            <button
              onClick={() => setCurrentTab('list')}
              className={`flex-1 flex flex-col items-center gap-1 py-3 rounded-2xl transition-all ${
                currentTab === 'list' ? 'bg-app-primary text-white shadow-lg' : 'text-slate-400'
              }`}
            >
              <LayoutGrid size={22} />
              <span className="text-[10px] font-black uppercase tracking-widest">Lista</span>
            </button>

            {/* Botón Perfil */}
            <button
              onClick={() => setCurrentTab('profile')}
              className={`flex-1 flex flex-col items-center gap-1 py-3 rounded-2xl transition-all ${
                currentTab === 'profile' ? 'bg-app-primary text-white shadow-lg' : 'text-slate-400'
              }`}
            >
              <User size={22} />
              <span className="text-[10px] font-black uppercase tracking-widest">Perfil</span>
            </button>
            
          </div>
        </nav>
      </div>
    );
  }

  // --- FLUJO DE AUTH ---
  return (
    <div className="App">
      {authView === 'register' ? (
        <RegisterScreen 
          onRegisterSuccess={() => {}} 
          onGoToLogin={() => setAuthView('login')} 
        />
      ) : (
        <LoginScreen 
          onLoginSuccess={() => {}} 
          onGoToRegister={() => setAuthView('register')} 
        />
      )}
    </div>
  );
};
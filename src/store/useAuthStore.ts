import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { jwtDecode } from 'jwt-decode';

interface User {
  id: string;
  firstName: string;
  email: string;
  country: string;
}

interface AuthState {
  token: string | null;
  user: User | null;
  groupStatus: 'NONE' | 'PENDING' | 'APPROVED' | 'ADMIN'; // NONE para modo individual
  groupName: string | null;
  biometricsEnabled: boolean;
  
  // Acciones
  setSession: (token: string, groupStatus: AuthState['groupStatus'], groupName: string | null) => void;
  logout: () => void;
  setBiometrics: (enabled: boolean) => void;
  updateGroupStatus: (status: AuthState['groupStatus']) => void; // Para cuando el admin aprueba por WebSocket
  isAuthenticated: () => boolean;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      token: null,
      user: null,
      groupStatus: 'NONE',
      groupName: null,
      biometricsEnabled: false,

      setSession: (token, groupStatus, groupName) => {
        try {
          // Decodificamos el JWT para extraer datos básicos del usuario (id, email)
          const decoded: any = jwtDecode(token);
          set({ 
            token, 
            user: { 
              id: decoded.sub, 
              email: decoded.email, 
              firstName: decoded.firstName || '', // Go debe enviar esto en el claim
              country: decoded.country || 'ES' 
            },
            groupStatus,
            groupName
          });
        } catch (error) {
          console.error("Error decodificando token:", error);
          get().logout();
        }
      },

      logout: () => set({ token: null, user: null, groupStatus: 'NONE', groupName: null }),
      
      setBiometrics: (enabled) => set({ biometricsEnabled: enabled }),
      
      updateGroupStatus: (status) => set({ groupStatus: status }),

      isAuthenticated: () => {
        const token = get().token;
        if (!token) return false;
        try {
          // Verificamos si el token expiró
          const decoded: any = jwtDecode(token);
          return decoded.exp * 1000 > Date.now();
        } catch {
          return false;
        }
      },
    }),
    {
      name: 'auth-storage', // Nombre en LocalStorage
      storage: createJSONStorage(() => localStorage),
    }
  )
);
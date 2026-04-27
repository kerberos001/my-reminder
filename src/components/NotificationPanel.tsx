import React, { useEffect } from 'react';
import { Drawer } from 'vaul';
import { X, Bell, AlertTriangle, UserPlus, Clock, Inbox, Check, Ban, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery, useMutation } from '@apollo/client/react';
import { GET_NOTIFICATIONS, AUTHORIZE_MEMBER, NOTIFICATION_ADDED } from '../graphql/notifications';

// 1. Interfaz personalizada para evitar conflictos con la interfaz 'Notification' del navegador
interface AppNotification {
  id: string;
  type: 'URGENT' | 'GROUP_REQUEST' | 'INFO';
  title: string;
  message: string;
  createdAt: string;
  requesterId?: string;
  groupId?: string;
  isRead: boolean;
}

// 2. Definición de tipos para las respuestas de Apollo (evita errores de 'unknown' y 'any')
interface GetNotificationsData {
  notifications: AppNotification[];
}

interface OnNotificationAddedData {
  notificationAdded: AppNotification;
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

// Configuración estética de los tipos de notificación
const typeConfig: Record<string, { icon: any; color: string; bg: string }> = {
  URGENT: { icon: AlertTriangle, color: 'text-red-600', bg: 'bg-red-50' },
  GROUP_REQUEST: { icon: UserPlus, color: 'text-emerald-600', bg: 'bg-emerald-50' },
  INFO: { icon: Bell, color: 'text-blue-600', bg: 'bg-blue-50' },
};

export const NotificationPanel = ({ isOpen, onClose }: Props) => {
  // 3. Query principal con tipado estricto
  const { data, loading, refetch, subscribeToMore } = useQuery<GetNotificationsData>(
    GET_NOTIFICATIONS,
    { skip: !isOpen }
  );

  // 4. Configuración del WebSocket para tiempo real
  useEffect(() => {
    if (!isOpen) return;

    const unsubscribe = subscribeToMore<OnNotificationAddedData>({
      document: NOTIFICATION_ADDED,
      updateQuery: (prev, { subscriptionData }): GetNotificationsData => {
        // Validación de datos entrantes
        if (!subscriptionData.data) return prev as GetNotificationsData;
        
        const newNotif = subscriptionData.data.notificationAdded;
        const currentNotifications = prev.notifications || [];

        // Evitar duplicados (idempotencia en el cache)
        if (currentNotifications.find((n) => n?.id === newNotif.id)) {
          return prev as GetNotificationsData;
        }

        // Retornar nuevo estado fusionado
        return {
          ...prev,
          notifications: [newNotif, ...currentNotifications],
        } as GetNotificationsData;
      },
    });

    return () => unsubscribe();
  }, [isOpen, subscribeToMore]);

  // 5. Mutación para autorizar miembros en group_members
  const [authorize] = useMutation(AUTHORIZE_MEMBER, {
    onCompleted: () => refetch(),
  });

  const handleAction = async (requesterId: string, groupId: string, approve: boolean) => {
    try {
      await authorize({
        variables: { requesterId, groupId, approve }
      });
    } catch (err) {
      console.error("Error en autorización:", err);
      alert("No se pudo completar la acción.");
    }
  };

  const notifications = data?.notifications || [];

  return (
    <Drawer.Root open={isOpen} onOpenChange={onClose}>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 bg-black/40 z-[60] backdrop-blur-sm" />
        <Drawer.Content className="fixed bottom-0 left-0 right-0 max-h-[92vh] z-[70] bg-white rounded-t-[40px] p-7 focus:outline-none flex flex-col shadow-2xl border-t border-slate-100">
          
          {/* Handle del Drawer para móviles */}
          <div className="mx-auto w-12 h-1.5 flex-shrink-0 rounded-full bg-slate-200 mb-9" />

          {/* Header del Panel */}
          <div className="flex justify-between items-center mb-10 px-1">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-app-accent/10 rounded-2xl text-app-accent relative">
                <Bell size={24} />
                {/* Indicador visual de conexión WebSocket activa */}
                <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-white animate-pulse" />
              </div>
              <div>
                <h2 className="text-2xl font-black text-slate-900 tracking-tight">
                  Notificaciones
                </h2>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                  Live Sincronizado
                </p>
              </div>
            </div>
            <button 
              onClick={onClose} 
              className="p-2 text-slate-300 hover:text-slate-600 rounded-full hover:bg-slate-100 transition-colors"
            >
              <X size={24} />
            </button>
          </div>

          {/* Lista de Notificaciones con animaciones fluidas */}
          <div className="overflow-y-auto pr-1 flex-grow space-y-4 pb-8">
            <AnimatePresence mode="popLayout">
              {loading && notifications.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 gap-4">
                  <Loader2 className="animate-spin text-app-accent" size={32} />
                  <p className="text-slate-400 text-sm font-medium">Buscando alertas...</p>
                </div>
              ) : notifications.length > 0 ? (
                notifications.map((notif, index) => {
                  const config = typeConfig[notif.type] || typeConfig.INFO;
                  const Icon = config.icon;

                  return (
                    <motion.div
                      key={notif.id}
                      layout
                      initial={{ opacity: 0, scale: 0.9, y: 20 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      transition={{ delay: index * 0.02 }}
                      className="bg-slate-50 p-5 rounded-[28px] border border-slate-100 flex flex-col gap-4 shadow-sm"
                    >
                      <div className="flex gap-4 items-start">
                        <div className={`p-3.5 rounded-2xl flex-shrink-0 ${config.bg} ${config.color}`}>
                          <Icon size={22} />
                        </div>
                        <div className="flex-grow">
                          <h3 className="font-bold text-slate-900 leading-tight mb-1">
                            {notif.title}
                          </h3>
                          <p className="text-slate-500 text-sm leading-snug mb-2">
                            {notif.message}
                          </p>
                          <div className="flex items-center gap-1.5 text-slate-400 text-[10px] font-bold uppercase tracking-widest">
                            <Clock size={12} /> {notif.createdAt}
                          </div>
                        </div>
                      </div>

                      {/* Acciones para solicitudes de unión a grupo */}
                      {notif.type === 'GROUP_REQUEST' && notif.requesterId && notif.groupId && (
                        <div className="flex gap-3 pt-2">
                          <button 
                            onClick={() => handleAction(notif.requesterId!, notif.groupId!, true)}
                            className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white py-3.5 rounded-2xl text-xs font-black uppercase tracking-widest flex items-center justify-center gap-2 transition-all active:scale-95 shadow-lg shadow-emerald-100"
                          >
                            <Check size={16} /> Aprobar
                          </button>
                          <button 
                            onClick={() => handleAction(notif.requesterId!, notif.groupId!, false)}
                            className="flex-1 bg-white border border-slate-200 text-slate-500 py-3.5 rounded-2xl text-xs font-black uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-slate-50 transition-all active:scale-95"
                          >
                            <Ban size={16} /> Rechazar
                          </button>
                        </div>
                      )}
                    </motion.div>
                  );
                })
              ) : (
                <motion.div 
                  initial={{ opacity: 0 }} 
                  animate={{ opacity: 1 }} 
                  className="flex flex-col items-center justify-center py-20 text-center space-y-4"
                >
                  <div className="p-8 bg-slate-50 rounded-full text-slate-200">
                    <Inbox size={60} strokeWidth={1} />
                  </div>
                  <p className="text-slate-400 font-bold">Todo al día por aquí</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Botón de Cierre Inferior */}
          <div className="pt-6 border-t border-slate-100">
            <button 
              onClick={onClose}
              className="w-full p-5 bg-slate-900 text-white rounded-[24px] text-lg font-bold shadow-xl active:scale-[0.97] transition-transform"
            >
              Cerrar Centro
            </button>
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
};
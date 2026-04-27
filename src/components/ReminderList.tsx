import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery, useMutation } from '@apollo/client/react';
import { GET_MY_REMINDERS, DELETE_REMINDER } from '../graphql/reminders';
import { ReminderDetail } from './ReminderDetail';
import { ReminderCard } from './ReminderCard';
import { NotificationPanel } from './NotificationPanel';
import { Bell, Search, Plus, Loader2, Sparkles } from 'lucide-react';
import { GET_NOTIFICATIONS } from '../graphql/notifications';

// --- Interfaces ---
interface Reminder {
  id: string;
  title: string;
  description?: string;
  priority: number;
  isCompleted: boolean;
  dueDate?: string;
}

interface AppNotification {
  id: string;
  type: 'URGENT' | 'GROUP_REQUEST' | 'INFO';
  title: string;
  message: string;
  createdAt: string;
  isRead: boolean;
}

interface GetNotificationsData {
  notifications: AppNotification[];
}

interface GetRemindersData {
  myReminders: Reminder[];
}

export const ReminderList = () => {
  const [selectedReminder, setSelectedReminder] = useState<Reminder | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

  // Queries
  const { loading, error, data } = useQuery<GetRemindersData>(GET_MY_REMINDERS);
  const { data: notifications } = useQuery<GetNotificationsData>(GET_NOTIFICATIONS);

  // Mutation
  const [deleteMutation] = useMutation(DELETE_REMINDER, {
    refetchQueries: [{ query: GET_MY_REMINDERS }],
  });

  const unreadCount = notifications?.notifications.filter(n => !n.isRead).length || 0;

  const sortedReminders = useMemo(() => {
    if (!data?.myReminders) return [];
    return [...data.myReminders]
      .filter((r) => r.title.toLowerCase().includes(searchQuery.toLowerCase()))
      .sort((a, b) => (b.priority || 0) - (a.priority || 0));
  }, [data, searchQuery]);

  const handleDelete = (id: string) => {
    deleteMutation({ variables: { id } });
    
  };

  if (error) return <div className="p-10 text-rose-500 font-bold">Error: {error.message}</div>;

  return (
    <div className="min-h-screen bg-[#F8FAFC] px-6 pt-16 pb-32">
      {/* --- HEADER --- */}
      <header className="flex justify-between items-center mb-10">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-4xl font-black text-slate-900 tracking-tight">
              Recordatorios
            </h1>
            <Sparkles className="text-indigo-500" size={24} />
          </div>
          <p className="text-slate-400 font-medium tracking-wide">
            Organiza tu día con estilo.
          </p>
        </div>
        
        <button 
          onClick={() => setIsNotificationsOpen(true)}
          className="relative p-4 bg-white shadow-sm border border-slate-100 rounded-3xl text-slate-600 hover:text-indigo-600 transition-all active:scale-90"
        >
          <Bell size={26} />
          {unreadCount > 0 && (
            <span className="absolute top-2 right-2 flex h-5 w-5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-5 w-5 bg-rose-500 text-[10px] text-white font-black items-center justify-center">
                {unreadCount}
              </span>
            </span>
          )}
        </button>
      </header>

      {/* --- BUSCADOR (Efecto Glass) --- */}
      <div className="relative mb-10">
        <div className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400">
          <Search size={22} />
        </div>
        <input 
          type="text" 
          placeholder="Buscar en tus notas..." 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full py-5 pl-14 pr-6 bg-white/80 backdrop-blur-md rounded-[2rem] border border-slate-200/60 text-lg shadow-sm focus:border-indigo-300 focus:ring-4 focus:ring-indigo-500/5 outline-none transition-all placeholder:text-slate-300"
        />
      </div>

      {/* --- GRID --- */}
      {loading ? (
        <div className="flex flex-col items-center justify-center p-20 gap-4">
          <Loader2 className="animate-spin text-indigo-500" size={48} />
          <p className="text-slate-400 font-bold animate-pulse">Cargando tu bento...</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-5">
          <AnimatePresence mode="popLayout">
            {sortedReminders.map((reminder) => (
              <ReminderCard 
                key={reminder.id} 
                reminder={reminder} 
                onTap={() => setSelectedReminder(reminder)}
                onDelete={() => handleDelete(reminder.id)}
              />
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* --- MODALES Y PANELES --- */}
      <ReminderDetail 
        reminder={selectedReminder} 
        onClose={() => setSelectedReminder(null)} 
      />

      <NotificationPanel 
        isOpen={isNotificationsOpen} 
        onClose={() => setIsNotificationsOpen(false)} 
      />

      {/* --- FAB (Botón Flotante Estilo iOS) --- */}
      <motion.button 
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setSelectedReminder({ id: 'new', title: '', priority: 1, isCompleted: false })}
        className="fixed bottom-24 right-8 w-18 h-18 bg-slate-900 text-white rounded-full shadow-[0_20px_50px_rgba(0,0,0,0.2)] z-50 flex items-center justify-center border-4 border-white"
      >
        <Plus size={35} strokeWidth={3} />
      </motion.button>
    </div>
  );
};
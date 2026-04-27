import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

// Definimos cómo luce un Recordatorio
export interface Reminder {
  id: string;
  title: string;
  quantity: number;
  priority: number; // <--- Añadido (1, 2 o 3)
  completed: boolean;
  updatedAt: number; // Importante para la sincronización con Go/Postgres
}

interface ReminderState {
  reminders: Reminder[];
  // Acciones CRUD
  addReminder: (title: string, quantity: number, priority: number) => void;
  updateReminder: (id: string, updates: Partial<Reminder>) => void;
  deleteReminder: (id: string) => void;
  toggleComplete: (id: string) => void;
}

export const useReminderStore = create<ReminderState>()(
  persist(
    (set) => ({
      reminders: [],

      addReminder: (title, quantity, priority = 1) => 
        set((state) => ({
          reminders: [
            {
              id: crypto.randomUUID(), // Genera ID único en el cliente
              title,
              quantity,
              priority, // <--- Guardamos la prioridad
              completed: false,
              updatedAt: Date.now(),
            },
            ...state.reminders,
          ],
        })),

     updateReminder: (id, updates) =>
        set((state) => ({
          reminders: state.reminders.map((r) =>
            // Importante: Actualizamos updatedAt para la futura sincronización con Go
            r.id === id ? { ...r, ...updates, updatedAt: Date.now() } : r
          ),
        })),

      deleteReminder: (id) =>
        set((state) => ({
          reminders: state.reminders.filter((r) => r.id !== id),
        })),

      toggleComplete: (id) =>
        set((state) => ({
          reminders: state.reminders.map((r) =>
            r.id === id ? { ...r, completed: !r.completed, updatedAt: Date.now() } : r
          ),
        })),
    }),
    {
      name: 'reminders-storage', // Nombre de la llave en LocalStorage
      storage: createJSONStorage(() => localStorage),
    }
  )
);
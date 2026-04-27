import React, { useState, useEffect } from 'react';
import { Drawer } from 'vaul';
import { X, Star, Loader2, AlignLeft, CheckCircle2, Save, Plus } from 'lucide-react';
import { useMutation } from '@apollo/client/react';
import { CREATE_REMINDER, UPDATE_REMINDER, GET_MY_REMINDERS } from '../graphql/reminders';

interface Reminder {
  id: string;
  title: string;
  description?: string;
  priority: number;
  isCompleted: boolean;
  dueDate?: string;
}

interface Props {
  reminder: Reminder | null;
  onClose: () => void;
}

export const ReminderDetail = ({ reminder, onClose }: Props) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState(1);
  const [isCompleted, setIsCompleted] = useState(false);

  const isNew = reminder?.id === 'new';

  useEffect(() => {
    if (reminder && !isNew) {
      setTitle(reminder.title);
      setDescription(reminder.description || '');
      setPriority(reminder.priority);
      setIsCompleted(reminder.isCompleted);
    } else {
      setTitle('');
      setDescription('');
      setPriority(1);
      setIsCompleted(false);
    }
  }, [reminder, isNew]);

  const [createReminder, { loading: creating }] = useMutation(CREATE_REMINDER, {
    refetchQueries: [{ query: GET_MY_REMINDERS }],
    onCompleted: onClose
  });

  const [updateReminder, { loading: updating }] = useMutation(UPDATE_REMINDER, {
    refetchQueries: [{ query: GET_MY_REMINDERS }],
    onCompleted: onClose
  });

  const handleSave = () => {
    if (!title.trim()) return;

    const variables = {
      title,
      description,
      priority: Math.floor(priority),
      completed: isCompleted,
      dueDate: new Date().toISOString()
    };

    if (isNew) {
      createReminder({ variables });
    } else if (reminder) {
      updateReminder({ 
        variables: { id: reminder.id, ...variables } 
      });
    }
  };

  if (!reminder) return null;
  const isBusy = creating || updating;

  return (
    <Drawer.Root open={!!reminder} onOpenChange={onClose} shouldScaleBackground>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 bg-black/50 z-50 backdrop-blur-sm" />
        <Drawer.Content className="fixed bottom-0 left-0 right-0 max-h-[94vh] z-50 bg-white rounded-t-[48px] p-8 focus:outline-none flex flex-col shadow-[0_-20px_60px_-15px_rgba(0,0,0,0.3)]">
          
          {/* Handle bar superior */}
          <div className="mx-auto w-14 h-1.5 flex-shrink-0 rounded-full bg-slate-200 mb-8" />

          {/* Header */}
          <div className="flex justify-between items-center mb-10">
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-xl ${isNew ? 'bg-indigo-50 text-indigo-600' : 'bg-slate-100 text-slate-600'}`}>
                {isNew ? <Plus size={24} /> : <AlignLeft size={24} />}
              </div>
              <Drawer.Title className="text-3xl font-black text-slate-900 tracking-tight">
                {isNew ? 'Nueva Tarea' : 'Editar Tarea'}
              </Drawer.Title>
            </div>
            <button 
              onClick={onClose} 
              className="p-2.5 text-slate-400 bg-slate-50 rounded-full hover:bg-slate-100 transition-all active:scale-90"
            >
              <X size={22} />
            </button>
          </div>

          {/* Formulario */}
          <div className="overflow-y-auto space-y-10 pb-12 flex-grow scrollbar-hide">
            {/* Título Principal */}
            <div className="group">
              <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4 block px-1">Título de la Tarea</label>
              <input 
                type="text" 
                autoFocus
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ej. Diseño de Interfaz Bento"
                className="w-full p-6 bg-[#F8FAFC] rounded-3xl border border-slate-100 text-2xl font-bold text-slate-800 placeholder:text-slate-300 focus:bg-white focus:ring-4 focus:ring-indigo-500/5 focus:border-indigo-400 outline-none transition-all shadow-sm"
              />
            </div>

            {/* Descripción */}
            <div>
              <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4 block px-1">Notas y Detalles</label>
              <div className="relative">
                <textarea 
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Añade una descripción aquí..."
                  rows={4}
                  className="w-full p-6 bg-[#F8FAFC] rounded-3xl border border-slate-100 text-lg text-slate-600 placeholder:text-slate-300 focus:bg-white focus:ring-4 focus:ring-indigo-500/5 focus:border-indigo-400 outline-none transition-all shadow-sm resize-none"
                />
              </div>
            </div>

            {/* Bento Grid Inferior: Prioridad y Estado */}
            <div className="grid grid-cols-2 gap-5">
              {/* Prioridad Selector */}
              <div className="bg-[#F8FAFC] p-6 rounded-[32px] border border-slate-100 flex flex-col justify-between h-32">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Prioridad</label>
                <div className="flex gap-2.5">
                  {[1, 2, 3].map((level) => (
                    <button
                      key={level}
                      onClick={() => setPriority(level)}
                      className="transition-all active:scale-150 hover:scale-110"
                    >
                      <Star
                        size={28}
                        className={`${level <= priority ? 'text-amber-400 fill-amber-400' : 'text-slate-200'} transition-all`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              {/* Status Toggle */}
              <button
                onClick={() => setIsCompleted(!isCompleted)}
                className={`p-6 rounded-[32px] border flex flex-col justify-between h-32 transition-all ${
                  isCompleted 
                  ? 'bg-emerald-50 border-emerald-100 shadow-sm' 
                  : 'bg-[#F8FAFC] border-slate-100'
                }`}
              >
                <label className={`text-[10px] font-black uppercase tracking-widest ${isCompleted ? 'text-emerald-600' : 'text-slate-400'}`}>
                  Estado
                </label>
                <div className="flex items-center gap-2">
                  <div className={`p-1.5 rounded-full ${isCompleted ? 'bg-emerald-500 text-white' : 'bg-slate-200 text-white'}`}>
                    <CheckCircle2 size={20} />
                  </div>
                  <span className={`font-black text-base ${isCompleted ? 'text-emerald-700' : 'text-slate-500'}`}>
                    {isCompleted ? 'Hecho' : 'Pendiente'}
                  </span>
                </div>
              </button>
            </div>
          </div>

          {/* Footer - El Botón de Guardado corregido */}
          <div className="pt-8 mt-auto">
            <button 
              onClick={handleSave}
              disabled={isBusy || !title.trim()}
              className={`w-full py-6 rounded-[32px] text-xl font-black flex items-center justify-center gap-3 transition-all active:scale-[0.96] shadow-2xl ${
                isBusy || !title.trim() 
                ? 'bg-slate-100 text-slate-400 border-none shadow-none cursor-not-allowed' 
                : 'bg-slate-900 text-white shadow-slate-900/20 hover:bg-black'
              }`}
            >
              {isBusy ? (
                <>
                  <Loader2 className="animate-spin" size={24} />
                  <span>Sincronizando...</span>
                </>
              ) : (
                <>
                  <Save size={24} />
                  <span>{isNew ? 'Crear Recordatorio' : 'Guardar Cambios'}</span>
                </>
              )}
            </button>
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
};
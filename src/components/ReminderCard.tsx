import { motion, useMotionValue, useTransform } from 'framer-motion';
import { Clock, Trash2, AlignLeft, CheckCircle2 } from 'lucide-react';
// Importamos la interfaz que definimos en la lista o la creamos aquí


// Interface para TypeScript según tu esquema de Go
interface Reminder {
  id: string;
  title: string;
  description?: string;
  priority: number;
  isCompleted: boolean;
  dueDate?: string;
}

interface CardProps {
  reminder: Reminder;
  onTap: () => void;
  onDelete: () => void;
}

const priorityConfig = {
  3: { label: 'ALTA', css: 'bg-red-100 text-red-700 border-red-200' },
  2: { label: 'MEDIA', css: 'bg-amber-100 text-amber-700 border-amber-200' },
  1: { label: 'BAJA', css: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
};

export const ReminderCard = ({ reminder, onTap, onDelete }: CardProps) => {
  const x = useMotionValue(0);
  
  // Transformaciones para el feedback visual del borrado
  const backgroundOpacity = useTransform(x, [-100, -50, 0], [1, 0.5, 0]);
  const iconScale = useTransform(x, [-120, -50], [1.1, 0.8]);
  const iconY = useTransform(x, [-60, 0], [0, 5]);

  const currentPriority = priorityConfig[reminder.priority as keyof typeof priorityConfig] || priorityConfig[1];

  // Formateo de fecha (Go envía ISO strings)
  const displayDate = reminder.dueDate 
    ? new Date(reminder.dueDate).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })
    : 'Sin fecha';

  return (
    <motion.div 
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, x: -200, transition: { duration: 0.2 } }}
      className="relative overflow-hidden rounded-[2rem] bg-slate-100" // Fondo que se ve al arrastrar
    >
      {/* CAPA TRASERA: ELIMINAR */}
      <motion.div 
        style={{ opacity: backgroundOpacity }}
        className="absolute inset-0 bg-red-500 flex items-center justify-end pr-8 z-0"
      >
        <motion.div style={{ scale: iconScale, y: iconY }} className="flex flex-col items-center text-white">
          <Trash2 size={24} strokeWidth={2.5} />
          <span className="text-[10px] font-black uppercase tracking-tighter">Borrar</span>
        </motion.div>
      </motion.div>

      {/* CAPA FRONTAL: LA TARJETA */}
      <motion.div
        drag="x"
        dragConstraints={{ left: -140, right: 0 }}
        dragElastic={0.1}
        style={{ x }}
        onDragEnd={(_, info) => {
          if (info.offset.x < -100) onDelete();
        }}
        onClick={onTap}
        // Si está completado, bajamos un poco la opacidad general
        className={`relative bg-white p-5 border border-slate-100 shadow-sm cursor-pointer z-10 touch-none flex flex-col justify-between h-44 transition-opacity ${reminder.isCompleted ? 'opacity-60' : 'opacity-100'}`}
      >
        <div className="space-y-2">
          <div className="flex justify-between items-start">
            <h3 className={`font-bold text-lg text-slate-900 leading-tight line-clamp-2 ${reminder.isCompleted ? 'line-through' : ''}`}>
              {reminder.title}
            </h3>
            {reminder.isCompleted && <CheckCircle2 size={18} className="text-emerald-500 flex-shrink-0" />}
          </div>

          {/* Cambiamos quantity por description (snippet) */}
          {reminder.description && (
            <p className="text-slate-400 text-xs flex items-start gap-1.5 line-clamp-2">
              <AlignLeft size={14} className="mt-0.5" />
              {reminder.description}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-3">
          <p className="text-[10px] text-slate-400 font-bold flex items-center gap-1.5 tabular-nums uppercase tracking-tight">
            <Clock size={12} />
            {displayDate}
          </p>
          
          <div className={`w-fit text-[9px] font-black px-2.5 py-1 rounded-xl border uppercase tracking-widest ${currentPriority.css}`}>
            {currentPriority.label}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};
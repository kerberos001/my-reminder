import { useMutation } from '@apollo/client/react';
import { motion } from 'framer-motion';
import { Bell, CheckCircle, Clock } from 'lucide-react';
import { TOGGLE_REMINDER } from '../graphql/mutations';
import { GET_MY_REMINDERS } from '../graphql/queries';

export const BentoCard = ({ id, title, description, priority, isCompleted, className }) => {
  const [toggle] = useMutation(TOGGLE_REMINDER, {
    // Esto asegura que la UI se refresque al instante
    refetchQueries: [{ query: GET_MY_REMINDERS }] 
  });
  return (
    <motion.div 
      onClick={() => toggle({ variables: { id } })}
      whileTap={{ scale: 0.95 }}
      className={`glass-card p-6 flex flex-col justify-between ${className}`}
    >
      <div>
        <div className="flex justify-between items-start mb-4">
          <span className={`p-2 rounded-xl ${priority === 3 ? 'bg-red-500/20 text-red-400' : 'bg-blue-500/20 text-blue-400'}`}>
            <Bell size={20} />
          </span>
          {isCompleted && <CheckCircle className="text-emerald-400" size={20} />}
        </div>
        <h3 className="text-xl font-bold mb-2">{title}</h3>
        <p className="text-slate-400 text-sm line-clamp-2">{description}</p>
      </div>
      
      <div className="mt-6 flex items-center gap-2 text-xs text-slate-500 font-medium uppercase tracking-wider">
        <Clock size={14} />
        <span>Próximamente</span>
      </div>
    </motion.div>
  );
};
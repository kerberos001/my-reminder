import { useQuery } from '@apollo/client/react';
import { GET_MY_REMINDERS } from '../graphql/queries';
import { BentoCard } from './bento/BentoCard';
import { motion } from 'framer-motion';
import { Plus } from 'lucide-react';

const Dashboard = () => {
  const { loading, error, data } = useQuery(GET_MY_REMINDERS);

  if (loading) return <div className="p-10 text-center">Cargando tu universo...</div>;
  if (error) return <div className="p-10 text-red-400">Error: {error.message}</div>;

  return (
    <div className="max-w-7xl mx-auto p-6">
      {/* Header Bento Style */}
      <header className="flex justify-between items-end mb-8 px-2">
        <div>
          <h1 className="text-4xl font-bold tracking-tight">Mis Recordatorios</h1>
          <p className="text-slate-400">Gestiona tus tareas con estilo Bento.</p>
        </div>
        <button className="bg-indigo-600 hover:bg-indigo-500 text-white p-4 rounded-2xl transition-all shadow-lg shadow-indigo-500/20">
          <Plus size={24} />
        </button>
      </header>

      {/* La Rejilla Bento */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 auto-rows-[180px]">
        {data.myReminders.map((reminder, index) => (
          <BentoCard
            key={reminder.id}
            {...reminder}
            // Truco: Las tarjetas pares ocupan 2 columnas, la tercera es más alta
            className={
              index % 4 === 0 ? "md:col-span-2 md:row-span-1" : 
              index % 4 === 2 ? "md:row-span-2" : 
              ""
            }
          />
        ))}
      </div>
    </div>
  );
};

export default Dashboard;
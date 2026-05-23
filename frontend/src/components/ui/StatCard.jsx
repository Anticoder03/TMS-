import { motion } from 'framer-motion';

const gradients = [
  'from-blue-500 to-cyan-500',
  'from-violet-500 to-purple-500',
  'from-emerald-500 to-teal-500',
  'from-orange-500 to-amber-500',
  'from-rose-500 to-pink-500',
  'from-indigo-500 to-blue-500',
];

export default function StatCard({ title, value, icon: Icon, index = 0, suffix = '' }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="stat-card group"
    >
      <div className={`absolute -right-4 -top-4 w-24 h-24 rounded-full bg-gradient-to-br ${gradients[index % gradients.length]} opacity-10 group-hover:opacity-20 transition`} />
      <div className="flex items-start justify-between relative">
        <div>
          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">{title}</p>
          <p className="text-2xl font-bold mt-1 text-slate-800 dark:text-white">
            {value}{suffix}
          </p>
        </div>
        {Icon && (
          <div className={`p-3 rounded-xl bg-gradient-to-br ${gradients[index % gradients.length]} text-white shadow-lg`}>
            <Icon size={22} />
          </div>
        )}
      </div>
    </motion.div>
  );
}

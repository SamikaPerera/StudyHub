import { motion } from 'framer-motion';

const StatsCard = ({ icon: Icon, label, value, sub, color = 'primary', delay = 0 }) => {
  const colors = {
    primary: 'from-primary-500 to-primary-600',
    purple:  'from-purple-500 to-purple-600',
    green:   'from-emerald-500 to-emerald-600',
    orange:  'from-orange-500 to-orange-600',
    red:     'from-red-500 to-red-600',
    blue:    'from-blue-500 to-blue-600',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="card p-5 flex items-start gap-4 hover:shadow-md transition-shadow duration-200"
    >
      <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${colors[color]} flex items-center justify-center flex-shrink-0`}>
        <Icon size={22} className="text-white" />
      </div>
      <div className="min-w-0">
        <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">{label}</p>
        <p className="text-2xl font-bold text-gray-900 dark:text-white mt-0.5">{value}</p>
        {sub && <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{sub}</p>}
      </div>
    </motion.div>
  );
};

export default StatsCard;

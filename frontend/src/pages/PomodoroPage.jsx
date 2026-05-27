import { motion } from 'framer-motion';
import PomodoroTimer from '../components/timer/PomodoroTimer';
import { getProfileStats } from '../api/profileApi';
import { useState, useEffect } from 'react';

const PomodoroPage = () => {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    getProfileStats().then((r) => setStats(r.data)).catch(() => {});
  }, []);

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Pomodoro Timer</h2>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Focus better with structured study sessions</p>
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card p-8">
        <PomodoroTimer />
      </motion.div>

      {/* Technique explanation */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="card p-5">
        <h3 className="font-semibold text-gray-900 dark:text-white mb-3">How Pomodoro works</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { step: '1', label: 'Focus', desc: '25 min deep work', color: 'bg-primary-50 dark:bg-primary-900/20 border-primary-100 dark:border-primary-800' },
            { step: '2', label: 'Break', desc: '5 min short rest', color: 'bg-green-50 dark:bg-green-900/20 border-green-100 dark:border-green-800' },
            { step: '3', label: 'Repeat', desc: '4 times', color: 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-100 dark:border-yellow-800' },
            { step: '4', label: 'Long Break', desc: '15 min refresh', color: 'bg-blue-50 dark:bg-blue-900/20 border-blue-100 dark:border-blue-800' },
          ].map((item) => (
            <div key={item.step} className={`p-3 rounded-xl border ${item.color} text-center`}>
              <div className="w-6 h-6 rounded-full bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 text-xs font-bold flex items-center justify-center mx-auto mb-2">{item.step}</div>
              <p className="text-sm font-medium text-gray-800 dark:text-gray-200">{item.label}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">{item.desc}</p>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Stats */}
      {stats && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="grid grid-cols-3 gap-4">
          {[
            { label: 'Total Sessions', value: stats.stats?.total_sessions || 0 },
            { label: 'Total Minutes', value: stats.stats?.total_minutes || 0 },
            { label: 'Study Hours', value: `${Math.round((stats.stats?.total_hours || 0) * 10) / 10}h` },
          ].map((s) => (
            <div key={s.label} className="card p-4 text-center">
              <p className="text-2xl font-bold text-primary-600 dark:text-primary-400">{s.value}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{s.label}</p>
            </div>
          ))}
        </motion.div>
      )}
    </div>
  );
};

export default PomodoroPage;

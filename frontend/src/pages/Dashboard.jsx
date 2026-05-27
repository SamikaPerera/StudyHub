import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, CheckSquare, Calendar, FolderOpen, Flame, Clock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getNotes }    from '../api/noteApi';
import { getTasks }    from '../api/taskApi';
import { getSchedules } from '../api/scheduleApi';
import { getProfileStats } from '../api/profileApi';
import StatsCard    from '../components/dashboard/StatsCard';
import TaskWidget   from '../components/dashboard/TaskWidget';
import QuoteWidget  from '../components/dashboard/QuoteWidget';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { DAYS, formatDate } from '../utils/helpers';
import { format } from 'date-fns';

const Dashboard = () => {
  const { user }           = useAuth();
  const [notes, setNotes]  = useState([]);
  const [tasks, setTasks]  = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [stats, setStats]  = useState(null);
  const [loading, setLoading] = useState(true);

  const today       = DAYS[new Date().getDay() === 0 ? 6 : new Date().getDay() - 1];
  const todaySchedule = schedules.filter((s) => s.day_of_week === today);
  const recentNotes   = notes.slice(0, 4);

  useEffect(() => {
    Promise.all([
      getNotes().then((r) => setNotes(r.data.notes || [])),
      getTasks().then((r) => setTasks(r.data.tasks || [])),
      getSchedules().then((r) => setSchedules(r.data.schedules || [])),
      getProfileStats().then((r) => setStats(r.data)),
    ]).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex items-center justify-center h-64"><LoadingSpinner size="lg" /></div>;

  const taskStats = {
    total:     tasks.length,
    completed: tasks.filter((t) => t.status === 'done').length,
    todo:      tasks.filter((t) => t.status === 'todo').length,
  };

  const greetingHour = new Date().getHours();
  const greeting = greetingHour < 12 ? 'Good morning' : greetingHour < 18 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
          {greeting}, {user?.name?.split(' ')[0]}! 👋
        </h2>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-0.5">
          {format(new Date(), 'EEEE, MMMM d, yyyy')} · {today}
        </p>
      </motion.div>

      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard icon={BookOpen}    label="Total Notes"    value={notes.length}           color="primary" delay={0}    />
        <StatsCard icon={CheckSquare} label="Tasks Done"     value={`${taskStats.completed}/${taskStats.total}`} color="green"   delay={0.05} />
        <StatsCard icon={Flame}       label="Study Streak"   value={`${user?.streak || 0}d`}  color="orange"  delay={0.1}  />
        <StatsCard icon={Clock}       label="Study Hours"    value={`${Math.round((stats?.stats?.total_hours || 0) * 10) / 10}h`} color="purple" delay={0.15} />
      </div>

      {/* Middle row */}
      <div className="grid lg:grid-cols-3 gap-4">
        {/* Task widget */}
        <div className="lg:col-span-2">
          <TaskWidget tasks={tasks} />
        </div>

        {/* Quote */}
        <QuoteWidget />
      </div>

      {/* Today's schedule + Recent notes */}
      <div className="grid lg:grid-cols-2 gap-4">
        {/* Schedule */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="card p-5">
          <div className="flex items-center gap-2 mb-4">
            <Calendar size={18} className="text-primary-500" />
            <h3 className="font-semibold text-gray-900 dark:text-white">Today's Schedule</h3>
            <span className="badge bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 text-[10px]">{today}</span>
          </div>
          {todaySchedule.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-6">No classes scheduled today</p>
          ) : (
            <ul className="space-y-2">
              {todaySchedule.map((s) => (
                <li key={s.id} className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800/50">
                  <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: s.color }} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-800 dark:text-gray-200 truncate">{s.title}</p>
                    {s.subject && <p className="text-xs text-gray-500">{s.subject}</p>}
                  </div>
                  <span className="text-xs text-gray-400 tabular-nums">{s.start_time?.slice(0,5)} – {s.end_time?.slice(0,5)}</span>
                </li>
              ))}
            </ul>
          )}
        </motion.div>

        {/* Recent notes */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <BookOpen size={18} className="text-primary-500" />
              <h3 className="font-semibold text-gray-900 dark:text-white">Recent Notes</h3>
            </div>
          </div>
          {recentNotes.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-6">No notes yet. Create your first note!</p>
          ) : (
            <ul className="space-y-2">
              {recentNotes.map((note) => (
                <li key={note.id} className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800/50" style={{ borderLeft: `2px solid ${note.color}` }}>
                  <div className="flex-1 min-w-0 pl-2">
                    <p className="text-sm font-medium text-gray-800 dark:text-gray-200 truncate">{note.title}</p>
                    <p className="text-xs text-gray-500">{note.category} · {formatDate(note.updated_at)}</p>
                  </div>
                  {note.pinned ? <span className="text-[10px] text-yellow-500">📌</span> : null}
                </li>
              ))}
            </ul>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default Dashboard;

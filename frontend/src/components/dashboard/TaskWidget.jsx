import { motion } from 'framer-motion';
import { CheckSquare, Clock } from 'lucide-react';
import { formatDate, priorityColors, isOverdue } from '../../utils/helpers';
import { Link } from 'react-router-dom';

const TaskWidget = ({ tasks = [] }) => {
  const upcoming = tasks.filter((t) => t.status !== 'done').slice(0, 5);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
      className="card p-5"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <CheckSquare size={18} className="text-primary-500" />
          <h3 className="font-semibold text-gray-900 dark:text-white">Upcoming Tasks</h3>
        </div>
        <Link to="/tasks" className="text-xs text-primary-600 dark:text-primary-400 hover:underline font-medium">View all</Link>
      </div>

      {upcoming.length === 0 ? (
        <p className="text-sm text-gray-400 text-center py-6">No pending tasks 🎉</p>
      ) : (
        <ul className="space-y-2.5">
          {upcoming.map((task) => (
            <li key={task.id} className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
              <div className={`w-2 h-2 rounded-full flex-shrink-0 ${task.priority === 'urgent' ? 'bg-red-500' : task.priority === 'high' ? 'bg-orange-500' : task.priority === 'medium' ? 'bg-yellow-500' : 'bg-green-500'}`} />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-800 dark:text-gray-200 truncate">{task.title}</p>
                {task.due_date && (
                  <p className={`text-xs mt-0.5 flex items-center gap-1 ${isOverdue(task.due_date) ? 'text-red-500' : 'text-gray-400'}`}>
                    <Clock size={11} />
                    {isOverdue(task.due_date) ? 'Overdue – ' : ''}{formatDate(task.due_date)}
                  </p>
                )}
              </div>
              <span className={`badge text-[10px] ${priorityColors[task.priority]}`}>{task.priority}</span>
            </li>
          ))}
        </ul>
      )}
    </motion.div>
  );
};

export default TaskWidget;

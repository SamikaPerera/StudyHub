import { motion } from 'framer-motion';
import { Pencil, Trash2, Clock, CheckCircle2, Circle, Loader2 } from 'lucide-react';
import { formatDate, priorityColors, statusColors, isOverdue } from '../../utils/helpers';

const statusIcons = {
  todo:        <Circle size={16} className="text-gray-400" />,
  in_progress: <Loader2 size={16} className="text-blue-500 animate-spin" />,
  done:        <CheckCircle2 size={16} className="text-green-500" />,
};

const TaskCard = ({ task, onEdit, onDelete, onStatusChange }) => (
  <motion.div
    layout
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -10 }}
    className={`card p-4 flex items-start gap-3 hover:shadow-md transition-all duration-200 group ${task.status === 'done' ? 'opacity-60' : ''}`}
  >
    <button onClick={() => onStatusChange(task)} className="mt-0.5 flex-shrink-0 hover:scale-110 transition-transform">
      {statusIcons[task.status]}
    </button>

    <div className="flex-1 min-w-0">
      <p className={`text-sm font-medium ${task.status === 'done' ? 'line-through text-gray-400' : 'text-gray-900 dark:text-white'}`}>{task.title}</p>
      {task.description && <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 line-clamp-2">{task.description}</p>}
      <div className="flex flex-wrap items-center gap-2 mt-2">
        <span className={`badge text-[10px] ${priorityColors[task.priority]}`}>{task.priority}</span>
        <span className={`badge text-[10px] ${statusColors[task.status]}`}>{task.status.replace('_', ' ')}</span>
        {task.due_date && (
          <span className={`text-[11px] flex items-center gap-1 ${isOverdue(task.due_date) && task.status !== 'done' ? 'text-red-500 font-medium' : 'text-gray-400'}`}>
            <Clock size={11} />
            {isOverdue(task.due_date) && task.status !== 'done' ? 'Overdue · ' : ''}{formatDate(task.due_date)}
          </span>
        )}
        {task.category && <span className="text-[11px] text-gray-400">{task.category}</span>}
      </div>
    </div>

    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
      <button onClick={() => onEdit(task)} className="p-1.5 rounded-lg text-gray-400 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors">
        <Pencil size={14} />
      </button>
      <button onClick={() => onDelete(task)} className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
        <Trash2 size={14} />
      </button>
    </div>
  </motion.div>
);

export default TaskCard;

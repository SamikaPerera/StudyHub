import { motion } from 'framer-motion';
import { Pin, Pencil, Trash2, Calendar } from 'lucide-react';
import { formatRelative, truncate } from '../../utils/helpers';

const NoteCard = ({ note, onEdit, onDelete, onPin }) => (
  <motion.div
    layout
    initial={{ opacity: 0, scale: 0.95 }}
    animate={{ opacity: 1, scale: 1 }}
    exit={{ opacity: 0, scale: 0.9 }}
    className="card p-5 flex flex-col gap-3 hover:shadow-md transition-all duration-200 cursor-pointer group"
    style={{ borderLeft: `3px solid ${note.color || '#6366f1'}` }}
    onClick={() => onEdit(note)}
  >
    <div className="flex items-start justify-between gap-2">
      <h3 className="font-semibold text-gray-900 dark:text-white text-sm leading-snug flex-1 min-w-0 truncate">{note.title}</h3>
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity" onClick={(e) => e.stopPropagation()}>
        <button onClick={() => onPin(note)} title="Pin note" className={`p-1.5 rounded-lg transition-colors ${note.pinned ? 'text-yellow-500' : 'text-gray-400 hover:text-yellow-500'} hover:bg-yellow-50 dark:hover:bg-yellow-900/20`}>
          <Pin size={14} />
        </button>
        <button onClick={() => onEdit(note)} className="p-1.5 rounded-lg text-gray-400 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors">
          <Pencil size={14} />
        </button>
        <button onClick={() => onDelete(note)} className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
          <Trash2 size={14} />
        </button>
      </div>
    </div>

    {note.content && (
      <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed flex-1">
        {truncate(note.content, 120)}
      </p>
    )}

    <div className="flex items-center justify-between pt-1">
      <span className="badge bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 text-[10px]">{note.category}</span>
      <span className="text-[10px] text-gray-400 flex items-center gap-1"><Calendar size={10} />{formatRelative(note.updated_at)}</span>
    </div>
  </motion.div>
);

export default NoteCard;

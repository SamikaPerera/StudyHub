import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, CheckSquare } from 'lucide-react';
import { getTasks, createTask, updateTask, deleteTask } from '../api/taskApi';
import TaskCard    from '../components/tasks/TaskCard';
import TaskForm    from '../components/tasks/TaskForm';
import ConfirmDialog from '../components/common/ConfirmDialog';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { statusColors, priorityColors } from '../utils/helpers';
import toast from 'react-hot-toast';

const STATUS_TABS = [
  { key: '', label: 'All' },
  { key: 'todo', label: 'To Do' },
  { key: 'in_progress', label: 'In Progress' },
  { key: 'done', label: 'Done' },
];

const Tasks = () => {
  const [tasks, setTasks]             = useState([]);
  const [stats, setStats]             = useState({});
  const [search, setSearch]           = useState('');
  const [statusFilter, setStatus]     = useState('');
  const [priorityFilter, setPriority] = useState('');
  const [loading, setLoading]         = useState(true);
  const [saving, setSaving]           = useState(false);
  const [deleting, setDeleting]       = useState(false);
  const [formOpen, setFormOpen]       = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [selected, setSelected]       = useState(null);

  const load = async () => {
    const params = {};
    if (search)         params.search   = search;
    if (statusFilter)   params.status   = statusFilter;
    if (priorityFilter) params.priority = priorityFilter;
    const { data } = await getTasks(params);
    setTasks(data.tasks || []);
    setStats(data.stats || {});
  };

  useEffect(() => { load().finally(() => setLoading(false)); }, [search, statusFilter, priorityFilter]);

  const openCreate = () => { setSelected(null); setFormOpen(true); };
  const openEdit   = (t) => { setSelected(t); setFormOpen(true); };
  const openDelete = (t) => { setSelected(t); setConfirmOpen(true); };

  const handleSave = async (form) => {
    setSaving(true);
    try {
      if (selected) { await updateTask(selected.id, form); toast.success('Task updated'); }
      else          { await createTask(form); toast.success('Task created'); }
      setFormOpen(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error saving task');
    } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteTask(selected.id);
      toast.success('Task deleted');
      setConfirmOpen(false);
      load();
    } catch { toast.error('Could not delete task'); }
    finally { setDeleting(false); }
  };

  const handleStatusChange = async (task) => {
    const cycle = { todo: 'in_progress', in_progress: 'done', done: 'todo' };
    await updateTask(task.id, { status: cycle[task.status] });
    load();
  };

  const completionPct = stats.total ? Math.round((stats.completed / stats.total) * 100) : 0;

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Tasks</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">{stats.completed || 0} of {stats.total || 0} completed</p>
        </div>
        <button onClick={openCreate} className="btn-primary flex items-center gap-2 self-start">
          <Plus size={18} /> New Task
        </button>
      </div>

      {/* Progress bar */}
      {stats.total > 0 && (
        <div className="card p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Overall Progress</span>
            <span className="text-sm font-bold text-primary-600 dark:text-primary-400">{completionPct}%</span>
          </div>
          <div className="w-full bg-gray-100 dark:bg-gray-800 rounded-full h-2.5">
            <motion.div
              initial={{ width: 0 }} animate={{ width: `${completionPct}%` }}
              className="h-2.5 rounded-full bg-gradient-to-r from-primary-500 to-purple-500"
              transition={{ duration: 0.5 }}
            />
          </div>
          <div className="flex gap-4 mt-3">
            {[['todo','To Do'], ['in_progress','In Progress'], ['done','Done']].map(([k, label]) => (
              <div key={k} className="flex items-center gap-1.5">
                <div className={`w-2 h-2 rounded-full ${k === 'done' ? 'bg-green-500' : k === 'in_progress' ? 'bg-blue-500' : 'bg-gray-400'}`} />
                <span className="text-xs text-gray-500">{stats[k] || 0} {label}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input className="input pl-10" placeholder="Search tasks…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select className="input sm:w-40" value={priorityFilter} onChange={(e) => setPriority(e.target.value)}>
          <option value="">All priorities</option>
          {['low','medium','high','urgent'].map((p) => <option key={p} value={p}>{p}</option>)}
        </select>
      </div>

      {/* Status tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {STATUS_TABS.map(({ key, label }) => (
          <button key={key} onClick={() => setStatus(key)}
            className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${statusFilter === key ? 'bg-primary-600 text-white shadow' : 'bg-white dark:bg-gray-900 text-gray-600 dark:text-gray-400 border border-gray-100 dark:border-gray-800 hover:border-primary-200'}`}>
            {label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>
      ) : tasks.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <CheckSquare size={48} className="text-gray-200 dark:text-gray-700 mb-4" />
          <p className="text-gray-500 dark:text-gray-400 font-medium">No tasks found</p>
          <button onClick={openCreate} className="btn-primary mt-4 flex items-center gap-2"><Plus size={16} /> Add Task</button>
        </div>
      ) : (
        <div className="space-y-2">
          <AnimatePresence>
            {tasks.map((t) => (
              <TaskCard key={t.id} task={t} onEdit={openEdit} onDelete={openDelete} onStatusChange={handleStatusChange} />
            ))}
          </AnimatePresence>
        </div>
      )}

      <TaskForm isOpen={formOpen} onClose={() => setFormOpen(false)} onSave={handleSave} task={selected} loading={saving} />
      <ConfirmDialog isOpen={confirmOpen} onClose={() => setConfirmOpen(false)} onConfirm={handleDelete} loading={deleting}
        title="Delete Task" message={`Delete "${selected?.title}"? This cannot be undone.`} />
    </div>
  );
};

export default Tasks;

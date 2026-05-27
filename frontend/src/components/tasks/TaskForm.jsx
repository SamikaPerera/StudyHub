import { useState, useEffect } from 'react';
import Modal from '../common/Modal';

const PRIORITIES  = ['low','medium','high','urgent'];
const STATUSES    = ['todo','in_progress','done'];
const CATEGORIES  = ['General','Assignment','Exam','Project','Reading','Research','Other'];

const TaskForm = ({ isOpen, onClose, onSave, task, loading }) => {
  const [form, setForm] = useState({
    title: '', description: '', status: 'todo', priority: 'medium',
    category: 'General', due_date: '', due_time: '',
  });

  useEffect(() => {
    if (task) {
      setForm({
        title:       task.title || '',
        description: task.description || '',
        status:      task.status || 'todo',
        priority:    task.priority || 'medium',
        category:    task.category || 'General',
        due_date:    task.due_date ? task.due_date.slice(0, 10) : '',
        due_time:    task.due_time || '',
      });
    } else {
      setForm({ title: '', description: '', status: 'todo', priority: 'medium', category: 'General', due_date: '', due_time: '' });
    }
  }, [task, isOpen]);

  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={task ? 'Edit Task' : 'New Task'} size="md">
      <form onSubmit={(e) => { e.preventDefault(); onSave(form); }} className="space-y-4">
        <input className="input" placeholder="Task title…" value={form.title} onChange={(e) => set('title', e.target.value)} required autoFocus />

        <textarea className="input resize-none" placeholder="Description (optional)" rows={3} value={form.description} onChange={(e) => set('description', e.target.value)} />

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Priority</label>
            <select className="input" value={form.priority} onChange={(e) => set('priority', e.target.value)}>
              {PRIORITIES.map((p) => <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Status</label>
            <select className="input" value={form.status} onChange={(e) => set('status', e.target.value)}>
              {STATUSES.map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Category</label>
            <select className="input" value={form.category} onChange={(e) => set('category', e.target.value)}>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Due Date</label>
            <input type="date" className="input" value={form.due_date} onChange={(e) => set('due_date', e.target.value)} />
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary text-sm">Cancel</button>
          <button type="submit" disabled={loading} className="btn-primary text-sm">
            {loading ? 'Saving…' : task ? 'Update Task' : 'Create Task'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default TaskForm;

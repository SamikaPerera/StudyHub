import { useState, useEffect } from 'react';
import Modal from '../common/Modal';

const COLORS = ['#6366f1','#8b5cf6','#ec4899','#ef4444','#f59e0b','#10b981','#3b82f6','#64748b'];
const CATEGORIES = ['General','Mathematics','Science','English','History','Programming','Art','Other'];

const NoteEditor = ({ isOpen, onClose, onSave, note, loading }) => {
  const [form, setForm] = useState({ title: '', content: '', category: 'General', color: '#6366f1', tags: '' });

  useEffect(() => {
    if (note) setForm({ title: note.title || '', content: note.content || '', category: note.category || 'General', color: note.color || '#6366f1', tags: note.tags || '' });
    else setForm({ title: '', content: '', category: 'General', color: '#6366f1', tags: '' });
  }, [note, isOpen]);

  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    onSave(form);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={note ? 'Edit Note' : 'New Note'} size="lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        <input className="input" placeholder="Note title…" value={form.title} onChange={(e) => set('title', e.target.value)} required autoFocus />

        <textarea
          className="input resize-none"
          placeholder="Write your note here…"
          rows={8}
          value={form.content}
          onChange={(e) => set('content', e.target.value)}
        />

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Category</label>
            <select className="input" value={form.category} onChange={(e) => set('category', e.target.value)}>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Tags (comma-separated)</label>
            <input className="input" placeholder="e.g. exam, chapter1" value={form.tags} onChange={(e) => set('tags', e.target.value)} />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-2">Colour</label>
          <div className="flex gap-2">
            {COLORS.map((c) => (
              <button type="button" key={c} onClick={() => set('color', c)}
                className={`w-7 h-7 rounded-full ring-2 transition-all ${form.color === c ? 'ring-gray-900 dark:ring-white scale-110' : 'ring-transparent'}`}
                style={{ backgroundColor: c }} />
            ))}
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary text-sm">Cancel</button>
          <button type="submit" disabled={loading} className="btn-primary text-sm">
            {loading ? 'Saving…' : note ? 'Update Note' : 'Create Note'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default NoteEditor;

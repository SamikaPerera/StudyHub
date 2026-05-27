import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Pencil, Trash2, Calendar } from 'lucide-react';
import { getSchedules, createSchedule, updateSchedule, deleteSchedule } from '../api/scheduleApi';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { DAYS, dayColors } from '../utils/helpers';
import toast from 'react-hot-toast';

const COLORS = ['#6366f1','#8b5cf6','#ec4899','#ef4444','#f59e0b','#10b981','#3b82f6'];

const defaultForm = { title: '', subject: '', day_of_week: 'Monday', start_time: '08:00', end_time: '09:00', location: '', color: '#6366f1' };

const Schedule = () => {
  const [schedules, setSchedules]     = useState([]);
  const [loading, setLoading]         = useState(true);
  const [saving, setSaving]           = useState(false);
  const [deleting, setDeleting]       = useState(false);
  const [formOpen, setFormOpen]       = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [selected, setSelected]       = useState(null);
  const [form, setForm]               = useState(defaultForm);
  const [activeDay, setActiveDay]     = useState(() => DAYS[new Date().getDay() === 0 ? 6 : new Date().getDay() - 1]);

  const load = () => getSchedules().then((r) => setSchedules(r.data.schedules || [])).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const openCreate = () => { setSelected(null); setForm({ ...defaultForm, day_of_week: activeDay }); setFormOpen(true); };
  const openEdit   = (s) => { setSelected(s); setForm({ title: s.title, subject: s.subject || '', day_of_week: s.day_of_week, start_time: s.start_time?.slice(0,5), end_time: s.end_time?.slice(0,5), location: s.location || '', color: s.color || '#6366f1' }); setFormOpen(true); };
  const openDelete = (s) => { setSelected(s); setConfirmOpen(true); };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (selected) { await updateSchedule(selected.id, form); toast.success('Updated'); }
      else          { await createSchedule(form); toast.success('Added to timetable'); }
      setFormOpen(false);
      load();
    } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try { await deleteSchedule(selected.id); toast.success('Deleted'); setConfirmOpen(false); load(); }
    catch { toast.error('Could not delete'); }
    finally { setDeleting(false); }
  };

  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));
  const dayItems = schedules.filter((s) => s.day_of_week === activeDay).sort((a,b) => a.start_time.localeCompare(b.start_time));

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">Weekly Timetable</h2>
        <button onClick={openCreate} className="btn-primary flex items-center gap-2"><Plus size={18} /> Add Class</button>
      </div>

      {/* Day tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {DAYS.map((day, i) => (
          <button key={day} onClick={() => setActiveDay(day)}
            className={`px-4 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${activeDay === day ? 'text-white shadow' : 'bg-white dark:bg-gray-900 text-gray-600 dark:text-gray-400 border border-gray-100 dark:border-gray-800'}`}
            style={activeDay === day ? { backgroundColor: dayColors[i] } : {}}>
            {day.slice(0,3)}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>
      ) : dayItems.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <Calendar size={48} className="text-gray-200 dark:text-gray-700 mb-4" />
          <p className="text-gray-500 dark:text-gray-400 font-medium">No classes on {activeDay}</p>
          <button onClick={openCreate} className="btn-primary mt-4 flex items-center gap-2"><Plus size={16} /> Add Class</button>
        </div>
      ) : (
        <div className="space-y-3">
          <AnimatePresence>
            {dayItems.map((s) => (
              <motion.div key={s.id} layout initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}
                className="card p-4 flex items-center gap-4 hover:shadow-md transition-all group"
                style={{ borderLeft: `4px solid ${s.color}` }}>
                <div className="text-center min-w-[80px]">
                  <p className="text-sm font-bold text-gray-800 dark:text-gray-200">{s.start_time?.slice(0,5)}</p>
                  <p className="text-xs text-gray-400">–</p>
                  <p className="text-xs text-gray-500">{s.end_time?.slice(0,5)}</p>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-900 dark:text-white text-sm">{s.title}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{[s.subject, s.location].filter(Boolean).join(' · ')}</p>
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => openEdit(s)} className="p-1.5 rounded-lg text-gray-400 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors"><Pencil size={14} /></button>
                  <button onClick={() => openDelete(s)} className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"><Trash2 size={14} /></button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Form modal */}
      <Modal isOpen={formOpen} onClose={() => setFormOpen(false)} title={selected ? 'Edit Class' : 'Add Class'}>
        <form onSubmit={handleSave} className="space-y-4">
          <input className="input" placeholder="Class title" value={form.title} onChange={(e) => set('title', e.target.value)} required autoFocus />
          <div className="grid grid-cols-2 gap-3">
            <input className="input" placeholder="Subject" value={form.subject} onChange={(e) => set('subject', e.target.value)} />
            <input className="input" placeholder="Location / Room" value={form.location} onChange={(e) => set('location', e.target.value)} />
            <div>
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Day</label>
              <select className="input" value={form.day_of_week} onChange={(e) => set('day_of_week', e.target.value)}>
                {DAYS.map((d) => <option key={d}>{d}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Colour</label>
              <div className="flex gap-2 mt-1">
                {COLORS.map((c) => (
                  <button type="button" key={c} onClick={() => set('color', c)}
                    className={`w-6 h-6 rounded-full ring-2 ${form.color === c ? 'ring-gray-900 dark:ring-white' : 'ring-transparent'}`}
                    style={{ backgroundColor: c }} />
                ))}
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Start Time</label>
              <input type="time" className="input" value={form.start_time} onChange={(e) => set('start_time', e.target.value)} required />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">End Time</label>
              <input type="time" className="input" value={form.end_time} onChange={(e) => set('end_time', e.target.value)} required />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setFormOpen(false)} className="btn-secondary text-sm">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary text-sm">{saving ? 'Saving…' : 'Save'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog isOpen={confirmOpen} onClose={() => setConfirmOpen(false)} onConfirm={handleDelete} loading={deleting}
        title="Remove Class" message={`Remove "${selected?.title}" from ${selected?.day_of_week}?`} />
    </div>
  );
};

export default Schedule;

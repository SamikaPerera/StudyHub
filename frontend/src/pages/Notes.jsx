import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Filter, Pin, BookOpen } from 'lucide-react';
import { getNotes, createNote, updateNote, deleteNote } from '../api/noteApi';
import NoteCard    from '../components/notes/NoteCard';
import NoteEditor  from '../components/notes/NoteEditor';
import ConfirmDialog from '../components/common/ConfirmDialog';
import LoadingSpinner from '../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

const Notes = () => {
  const [notes, setNotes]             = useState([]);
  const [categories, setCategories]   = useState([]);
  const [search, setSearch]           = useState('');
  const [filterCat, setFilterCat]     = useState('');
  const [loading, setLoading]         = useState(true);
  const [saving, setSaving]           = useState(false);
  const [deleting, setDeleting]       = useState(false);
  const [editorOpen, setEditorOpen]   = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [selected, setSelected]       = useState(null);

  const load = async () => {
    const params = {};
    if (search)    params.search = search;
    if (filterCat) params.category = filterCat;
    const { data } = await getNotes(params);
    setNotes(data.notes || []);
    setCategories(data.categories || []);
  };

  useEffect(() => { load().finally(() => setLoading(false)); }, [search, filterCat]);

  const openCreate = () => { setSelected(null); setEditorOpen(true); };
  const openEdit   = (note) => { setSelected(note); setEditorOpen(true); };
  const openDelete = (note) => { setSelected(note); setConfirmOpen(true); };

  const handleSave = async (form) => {
    setSaving(true);
    try {
      if (selected) {
        await updateNote(selected.id, form);
        toast.success('Note updated');
      } else {
        await createNote(form);
        toast.success('Note created');
      }
      setEditorOpen(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error saving note');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteNote(selected.id);
      toast.success('Note deleted');
      setConfirmOpen(false);
      load();
    } catch {
      toast.error('Could not delete note');
    } finally {
      setDeleting(false);
    }
  };

  const handlePin = async (note) => {
    await updateNote(note.id, { pinned: note.pinned ? 0 : 1 });
    load();
  };

  const pinned   = notes.filter((n) => n.pinned);
  const unpinned = notes.filter((n) => !n.pinned);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">My Notes</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">{notes.length} note{notes.length !== 1 ? 's' : ''}</p>
        </div>
        <button onClick={openCreate} className="btn-primary flex items-center gap-2 self-start sm:self-auto">
          <Plus size={18} /> New Note
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input className="input pl-10" placeholder="Search notes…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="relative">
          <Filter size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <select className="input pl-10 pr-8" value={filterCat} onChange={(e) => setFilterCat(e.target.value)}>
            <option value="">All categories</option>
            {categories.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>
      ) : notes.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <BookOpen size={48} className="text-gray-200 dark:text-gray-700 mb-4" />
          <p className="text-gray-500 dark:text-gray-400 font-medium">No notes found</p>
          <p className="text-gray-400 text-sm mt-1">Create your first note to get started</p>
          <button onClick={openCreate} className="btn-primary mt-4 flex items-center gap-2"><Plus size={16} /> New Note</button>
        </div>
      ) : (
        <>
          {pinned.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Pin size={14} className="text-yellow-500" />
                <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">Pinned</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                <AnimatePresence>
                  {pinned.map((n) => <NoteCard key={n.id} note={n} onEdit={openEdit} onDelete={openDelete} onPin={handlePin} />)}
                </AnimatePresence>
              </div>
            </div>
          )}

          {unpinned.length > 0 && (
            <div>
              {pinned.length > 0 && <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-3">All Notes</p>}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                <AnimatePresence>
                  {unpinned.map((n) => <NoteCard key={n.id} note={n} onEdit={openEdit} onDelete={openDelete} onPin={handlePin} />)}
                </AnimatePresence>
              </div>
            </div>
          )}
        </>
      )}

      <NoteEditor isOpen={editorOpen} onClose={() => setEditorOpen(false)} onSave={handleSave} note={selected} loading={saving} />
      <ConfirmDialog isOpen={confirmOpen} onClose={() => setConfirmOpen(false)} onConfirm={handleDelete} loading={deleting}
        title="Delete Note" message={`Are you sure you want to delete "${selected?.title}"? This action cannot be undone.`} />
    </div>
  );
};

export default Notes;

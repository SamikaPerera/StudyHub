import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Download, Trash2, Pencil, FolderOpen, Link as LinkIcon, FileText } from 'lucide-react';
import { getResources, createResource, updateResource, deleteResource, downloadResource } from '../api/resourceApi';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { typeIcons, formatBytes, formatRelative } from '../utils/helpers';
import toast from 'react-hot-toast';

const TYPES = ['pdf','link','video','image','doc','other'];
const CATEGORIES = ['General','Mathematics','Science','English','History','Programming','Art','Other'];

const Resources = () => {
  const [resources, setResources]     = useState([]);
  const [search, setSearch]           = useState('');
  const [typeFilter, setTypeFilter]   = useState('');
  const [loading, setLoading]         = useState(true);
  const [saving, setSaving]           = useState(false);
  const [deleting, setDeleting]       = useState(false);
  const [formOpen, setFormOpen]       = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [selected, setSelected]       = useState(null);
  const [form, setForm]               = useState({ title: '', description: '', type: 'pdf', url: '', category: 'General', subject: '' });
  const [file, setFile]               = useState(null);
  const fileRef                       = useRef();

  const load = async () => {
    const params = {};
    if (search)     params.search = search;
    if (typeFilter) params.type   = typeFilter;
    const { data } = await getResources(params);
    setResources(data.resources || []);
  };
  useEffect(() => { load().finally(() => setLoading(false)); }, [search, typeFilter]);

  const openCreate = () => { setSelected(null); setForm({ title: '', description: '', type: 'pdf', url: '', category: 'General', subject: '' }); setFile(null); setFormOpen(true); };
  const openEdit   = (r) => { setSelected(r); setForm({ title: r.title, description: r.description || '', type: r.type, url: r.url || '', category: r.category || 'General', subject: r.subject || '' }); setFile(null); setFormOpen(true); };
  const openDelete = (r) => { setSelected(r); setConfirmOpen(true); };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (selected) {
        await updateResource(selected.id, form);
        toast.success('Resource updated');
      } else {
        const fd = new FormData();
        Object.entries(form).forEach(([k, v]) => fd.append(k, v));
        if (file) fd.append('file', file);
        await createResource(fd);
        toast.success('Resource added');
      }
      setFormOpen(false);
      load();
    } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try { await deleteResource(selected.id); toast.success('Deleted'); setConfirmOpen(false); load(); }
    catch { toast.error('Could not delete'); }
    finally { setDeleting(false); }
  };

  const handleDownload = async (r) => {
    try {
      const { data } = await downloadResource(r.id);
      const url  = URL.createObjectURL(new Blob([data]));
      const link = document.createElement('a');
      link.href  = url;
      link.download = r.file_name || r.title;
      link.click();
      URL.revokeObjectURL(url);
      toast.success('Download started');
      load();
    } catch { toast.error('Download failed'); }
  };

  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Resources</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">{resources.length} resource{resources.length !== 1 ? 's' : ''}</p>
        </div>
        <button onClick={openCreate} className="btn-primary flex items-center gap-2"><Plus size={18} /> Add Resource</button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input className="input pl-10" placeholder="Search resources…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select className="input sm:w-40" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
          <option value="">All types</option>
          {TYPES.map((t) => <option key={t} value={t}>{typeIcons[t]} {t.toUpperCase()}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>
      ) : resources.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <FolderOpen size={48} className="text-gray-200 dark:text-gray-700 mb-4" />
          <p className="text-gray-500 dark:text-gray-400 font-medium">No resources yet</p>
          <button onClick={openCreate} className="btn-primary mt-4 flex items-center gap-2"><Plus size={16} /> Add Resource</button>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <AnimatePresence>
            {resources.map((r) => (
              <motion.div key={r.id} layout initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
                className="card p-4 flex flex-col gap-3 hover:shadow-md transition-all group">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{typeIcons[r.type] || '📦'}</span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">{r.title}</p>
                      <p className="text-xs text-gray-500">{r.category} {r.subject ? `· ${r.subject}` : ''}</p>
                    </div>
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => openEdit(r)} className="p-1.5 rounded-lg text-gray-400 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors"><Pencil size={13} /></button>
                    <button onClick={() => openDelete(r)} className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"><Trash2 size={13} /></button>
                  </div>
                </div>

                {r.description && <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2">{r.description}</p>}

                <div className="flex items-center justify-between mt-auto pt-1">
                  <span className="text-[10px] text-gray-400">{formatRelative(r.created_at)}{r.file_size ? ` · ${formatBytes(r.file_size)}` : ''}</span>
                  {r.file_path ? (
                    <button onClick={() => handleDownload(r)} className="flex items-center gap-1.5 text-xs text-primary-600 dark:text-primary-400 font-medium hover:underline">
                      <Download size={13} /> Download {r.downloads > 0 && `(${r.downloads})`}
                    </button>
                  ) : r.url ? (
                    <a href={r.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-xs text-primary-600 dark:text-primary-400 font-medium hover:underline">
                      <LinkIcon size={13} /> Open Link
                    </a>
                  ) : null}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Form modal */}
      <Modal isOpen={formOpen} onClose={() => setFormOpen(false)} title={selected ? 'Edit Resource' : 'Add Resource'} size="md">
        <form onSubmit={handleSave} className="space-y-4">
          <input className="input" placeholder="Title" value={form.title} onChange={(e) => set('title', e.target.value)} required autoFocus />
          <textarea className="input resize-none" placeholder="Description (optional)" rows={2} value={form.description} onChange={(e) => set('description', e.target.value)} />
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Type</label>
              <select className="input" value={form.type} onChange={(e) => set('type', e.target.value)}>
                {TYPES.map((t) => <option key={t} value={t}>{typeIcons[t]} {t.toUpperCase()}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Category</label>
              <select className="input" value={form.category} onChange={(e) => set('category', e.target.value)}>
                {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <input className="input" placeholder="Subject" value={form.subject} onChange={(e) => set('subject', e.target.value)} />
          {form.type === 'link' || form.type === 'video' ? (
            <input className="input" placeholder="URL (https://…)" type="url" value={form.url} onChange={(e) => set('url', e.target.value)} />
          ) : !selected ? (
            <div>
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Upload File (PDF, DOC, etc.)</label>
              <input ref={fileRef} type="file" className="input text-sm" accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.jpg,.jpeg,.png,.mp4,.zip" onChange={(e) => setFile(e.target.files[0])} />
            </div>
          ) : null}
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setFormOpen(false)} className="btn-secondary text-sm">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary text-sm">{saving ? 'Saving…' : 'Save'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog isOpen={confirmOpen} onClose={() => setConfirmOpen(false)} onConfirm={handleDelete} loading={deleting}
        title="Delete Resource" message={`Delete "${selected?.title}"? This cannot be undone.`} />
    </div>
  );
};

export default Resources;

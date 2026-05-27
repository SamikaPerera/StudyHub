import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Users, BookOpen, CheckSquare, FolderOpen, Clock, Shield, UserX, UserCheck, Trash2 } from 'lucide-react';
import { getAdminStats, getAdminUsers, toggleUser, deleteAdminUser } from '../../api/adminApi';
import StatsCard    from '../../components/dashboard/StatsCard';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { formatRelative } from '../../utils/helpers';
import toast from 'react-hot-toast';

const AdminDashboard = () => {
  const [stats, setStats]         = useState(null);
  const [users, setUsers]         = useState([]);
  const [loading, setLoading]     = useState(true);
  const [selected, setSelected]   = useState(null);
  const [confirmDel, setConfirmDel] = useState(false);
  const [deleting, setDeleting]   = useState(false);
  const [tab, setTab]             = useState('overview');

  const load = async () => {
    const [statsRes, usersRes] = await Promise.all([getAdminStats(), getAdminUsers()]);
    setStats(statsRes.data);
    setUsers(usersRes.data.users || []);
  };
  useEffect(() => { load().finally(() => setLoading(false)); }, []);

  const handleToggle = async (user) => {
    try {
      await toggleUser(user.id);
      toast.success(`User ${user.is_active ? 'deactivated' : 'activated'}`);
      load();
    } catch { toast.error('Failed to update user'); }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteAdminUser(selected.id);
      toast.success('User deleted');
      setConfirmDel(false);
      load();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to delete'); }
    finally { setDeleting(false); }
  };

  if (loading) return <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>;

  const s = stats?.stats || {};

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-primary-100 dark:bg-primary-900/30 rounded-xl">
          <Shield size={20} className="text-primary-600 dark:text-primary-400" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Admin Dashboard</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">Platform overview & user management</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <StatsCard icon={Users}       label="Students"  value={s.users || 0}     color="primary" delay={0}    />
        <StatsCard icon={BookOpen}    label="Notes"     value={s.notes || 0}     color="purple"  delay={0.05} />
        <StatsCard icon={CheckSquare} label="Tasks"     value={s.tasks || 0}     color="green"   delay={0.1}  />
        <StatsCard icon={FolderOpen}  label="Resources" value={s.resources || 0} color="orange"  delay={0.15} />
        <StatsCard icon={Clock}       label="Sessions"  value={s.sessions || 0}  color="blue"    delay={0.2}  />
      </div>

      {/* Tab nav */}
      <div className="flex gap-2">
        {['overview', 'users'].map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-xl text-sm font-medium capitalize transition-all ${tab === t ? 'bg-primary-600 text-white' : 'bg-white dark:bg-gray-900 text-gray-600 dark:text-gray-400 border border-gray-100 dark:border-gray-800'}`}>
            {t}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Recent users */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card p-5">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Recently Joined</h3>
            <ul className="space-y-3">
              {(stats?.recentUsers || []).map((u) => (
                <li key={u.id} className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-400 to-purple-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                    {u.name[0].toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-800 dark:text-gray-200 truncate">{u.name}</p>
                    <p className="text-xs text-gray-400">{u.email} · Streak: {u.streak}🔥</p>
                  </div>
                  <span className="text-[10px] text-gray-400">{formatRelative(u.created_at)}</span>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Daily signups */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="card p-5">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Signups (last 30 days)</h3>
            <div className="flex items-end gap-1 h-32">
              {(stats?.dailySignups || []).slice(-14).map((d) => (
                <div key={d.date} className="flex-1 flex flex-col items-center gap-1">
                  <div className="w-full bg-primary-500 rounded-t" style={{ height: `${Math.max(4, (d.count / 5) * 100)}%`, maxHeight: '100%' }} title={`${d.date}: ${d.count}`} />
                </div>
              ))}
              {(stats?.dailySignups || []).length === 0 && <p className="text-sm text-gray-400 m-auto">No data yet</p>}
            </div>
          </motion.div>
        </div>
      )}

      {tab === 'users' && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 dark:border-gray-800 text-left">
                  <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">User</th>
                  <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Email</th>
                  <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Role</th>
                  <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Streak</th>
                  <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</th>
                  <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Joined</th>
                  <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-b border-gray-50 dark:border-gray-800/50 hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-gradient-to-br from-primary-400 to-purple-500 flex items-center justify-center text-white text-xs font-bold">
                          {u.name[0]}
                        </div>
                        <span className="font-medium text-gray-800 dark:text-gray-200">{u.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-500">{u.email}</td>
                    <td className="px-4 py-3">
                      <span className={`badge text-[10px] ${u.role === 'admin' ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400' : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'}`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-500">🔥 {u.streak}</td>
                    <td className="px-4 py-3">
                      <span className={`badge text-[10px] ${u.is_active ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'}`}>
                        {u.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-400 text-xs">{formatRelative(u.created_at)}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1">
                        <button onClick={() => handleToggle(u)} title={u.is_active ? 'Deactivate' : 'Activate'}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors">
                          {u.is_active ? <UserX size={14} /> : <UserCheck size={14} />}
                        </button>
                        {u.role !== 'admin' && (
                          <button onClick={() => { setSelected(u); setConfirmDel(true); }}
                            className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}

      <ConfirmDialog isOpen={confirmDel} onClose={() => setConfirmDel(false)} onConfirm={handleDelete} loading={deleting}
        title="Delete User" message={`Permanently delete ${selected?.name}? All their data will be lost.`} />
    </div>
  );
};

export default AdminDashboard;

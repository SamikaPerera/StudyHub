import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Camera, Save, Lock, Flame, Clock, BookOpen } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { updateProfile, uploadAvatar, changePassword, getProfileStats } from '../api/profileApi';
import { useEffect } from 'react';
import toast from 'react-hot-toast';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [name, setName]           = useState(user?.name || '');
  const [saving, setSaving]       = useState(false);
  const [uploading, setUploading] = useState(false);
  const [pwForm, setPwForm]       = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [savingPw, setSavingPw]   = useState(false);
  const [stats, setStats]         = useState(null);
  const fileRef                   = useRef();

  useEffect(() => {
    getProfileStats().then((r) => setStats(r.data)).catch(() => {});
  }, []);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await updateProfile({ name });
      updateUser(data.user);
      toast.success('Profile updated');
    } catch { toast.error('Failed to update profile'); }
    finally { setSaving(false); }
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('avatar', file);
      const { data } = await uploadAvatar(fd);
      updateUser(data.user);
      toast.success('Avatar updated');
    } catch { toast.error('Failed to upload avatar'); }
    finally { setUploading(false); }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirm) { toast.error('Passwords do not match'); return; }
    if (pwForm.newPassword.length < 6)          { toast.error('Password must be at least 6 characters'); return; }
    setSavingPw(true);
    try {
      await changePassword({ currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword });
      toast.success('Password changed successfully');
      setPwForm({ currentPassword: '', newPassword: '', confirm: '' });
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to change password'); }
    finally { setSavingPw(false); }
  };

  const avatarUrl = user?.avatar ? `/uploads/${user.avatar.split('uploads/')[1]}` : null;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <h2 className="text-xl font-bold text-gray-900 dark:text-white">Profile Settings</h2>

      {/* Stats bar */}
      {stats && (
        <div className="grid grid-cols-3 gap-4">
          {[
            { icon: Flame,    label: 'Day Streak',     value: `${user?.streak || 0} days`, color: 'text-orange-500' },
            { icon: Clock,    label: 'Study Hours',    value: `${Math.round((stats.stats?.total_hours || 0) * 10) / 10}h`, color: 'text-primary-500' },
            { icon: BookOpen, label: 'Total Sessions', value: stats.stats?.total_sessions || 0, color: 'text-purple-500' },
          ].map((s) => (
            <div key={s.label} className="card p-4 text-center">
              <s.icon size={22} className={`${s.color} mx-auto mb-2`} />
              <p className="text-lg font-bold text-gray-900 dark:text-white">{s.value}</p>
              <p className="text-xs text-gray-500">{s.label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Avatar + name */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card p-6">
        <h3 className="font-semibold text-gray-900 dark:text-white mb-5">Personal Information</h3>
        <div className="flex items-start gap-6">
          <div className="relative flex-shrink-0">
            {avatarUrl ? (
              <img src={avatarUrl} alt="avatar" className="w-20 h-20 rounded-full object-cover ring-4 ring-primary-100 dark:ring-primary-900" />
            ) : (
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary-400 to-purple-500 flex items-center justify-center text-white text-2xl font-bold ring-4 ring-primary-100 dark:ring-primary-900">
                {user?.name?.[0]?.toUpperCase()}
              </div>
            )}
            <button
              onClick={() => fileRef.current.click()}
              disabled={uploading}
              className="absolute bottom-0 right-0 p-1.5 bg-primary-600 text-white rounded-full shadow hover:bg-primary-700 transition-colors"
            >
              <Camera size={14} />
            </button>
            <input ref={fileRef} type="file" className="hidden" accept="image/*" onChange={handleAvatarChange} />
          </div>

          <form onSubmit={handleProfileSave} className="flex-1 space-y-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Full Name</label>
              <input className="input" value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Email Address</label>
              <input className="input opacity-60 cursor-not-allowed" value={user?.email || ''} readOnly />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Role</label>
              <input className="input opacity-60 cursor-not-allowed capitalize" value={user?.role || ''} readOnly />
            </div>
            <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2 text-sm">
              <Save size={16} /> {saving ? 'Saving…' : 'Save Changes'}
            </button>
          </form>
        </div>
      </motion.div>

      {/* Change password */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="card p-6">
        <div className="flex items-center gap-2 mb-5">
          <Lock size={18} className="text-primary-500" />
          <h3 className="font-semibold text-gray-900 dark:text-white">Change Password</h3>
        </div>
        <form onSubmit={handlePasswordChange} className="space-y-4 max-w-sm">
          <input className="input" type="password" placeholder="Current password" value={pwForm.currentPassword} onChange={(e) => setPwForm((p) => ({ ...p, currentPassword: e.target.value }))} required />
          <input className="input" type="password" placeholder="New password (min 6 chars)" value={pwForm.newPassword} onChange={(e) => setPwForm((p) => ({ ...p, newPassword: e.target.value }))} required />
          <input className="input" type="password" placeholder="Confirm new password" value={pwForm.confirm} onChange={(e) => setPwForm((p) => ({ ...p, confirm: e.target.value }))} required />
          <button type="submit" disabled={savingPw} className="btn-primary flex items-center gap-2 text-sm">
            <Lock size={16} /> {savingPw ? 'Updating…' : 'Update Password'}
          </button>
        </form>
      </motion.div>
    </div>
  );
};

export default Profile;

import React, { useState } from 'react';
import { UserCircle, Save, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function ProfilePage() {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({
    full_name: user?.full_name || '',
    company: user?.company || '',
    role: user?.role || '',
  });
  const [saved, setSaved] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    const res = await api.put('/auth/profile', form);
    setUser(res.data.user);
    localStorage.setItem('rx_user', JSON.stringify(res.data.user));
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-white">Recruiter Profile</h2>
        <p className="text-sm text-slate-400">Manage your identity and workspace metadata.</p>
      </div>

      <form onSubmit={handleSave} className="glass-card rounded-3xl p-6 space-y-4">
        <div className="flex items-center gap-4 pb-4 border-b border-white/10">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-violet-500 to-fuchsia-500 flex items-center justify-center text-xl font-bold text-white shadow-glow">
            {user?.full_name?.[0] || 'R'}
          </div>
          <div>
            <p className="text-base font-semibold text-white">{user?.full_name}</p>
            <p className="text-xs text-slate-400">{user?.email}</p>
          </div>
        </div>

        <div>
          <label className="block text-xs text-slate-300 mb-1">Full Name</label>
          <input
            type="text"
            value={form.full_name}
            onChange={(e) => setForm({ ...form, full_name: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm text-white"
          />
        </div>

        <div>
          <label className="block text-xs text-slate-300 mb-1">Organization</label>
          <input
            type="text"
            value={form.company}
            onChange={(e) => setForm({ ...form, company: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm text-white"
          />
        </div>

        <div>
          <label className="block text-xs text-slate-300 mb-1">Role Title</label>
          <input
            type="text"
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm text-white"
          />
        </div>

        <div className="flex items-center justify-between pt-2">
          {saved ? (
            <span className="text-xs text-emerald-300 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" /> Profile saved
            </span>
          ) : (
            <span />
          )}
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-xs font-semibold text-white shadow-glow flex items-center gap-1.5"
          >
            <Save className="w-4 h-4" /> Save Changes
          </button>
        </div>
      </form>
    </div>
  );
}

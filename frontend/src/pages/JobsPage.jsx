import React, { useEffect, useState } from 'react';
import { Briefcase, Plus, Trash2, Edit3, MapPin } from 'lucide-react';
import api from '../services/api';

const EMPTY_FORM = {
  title: '',
  department: 'Engineering',
  description: '',
  required_skills: '',
  preferred_skills: '',
  min_experience: 3,
  education_req: "Bachelor's Degree",
  location: 'Remote / Hybrid',
};

export default function JobsPage() {
  const [jobs, setJobs] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const loadJobs = () => {
    api.get('/jobs').then((res) => setJobs(res.data.jobs || []));
  };

  useEffect(() => {
    loadJobs();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (editingId) {
      await api.put(`/jobs/${editingId}`, form);
    } else {
      await api.post('/jobs', form);
    }
    setForm(EMPTY_FORM);
    setEditingId(null);
    setShowForm(false);
    loadJobs();
  };

  const handleEdit = (job) => {
    setForm({
      title: job.title,
      department: job.department,
      description: job.description,
      required_skills: (job.required_skills || []).join(', '),
      preferred_skills: (job.preferred_skills || []).join(', '),
      min_experience: job.min_experience,
      education_req: job.education_req,
      location: job.location,
    });
    setEditingId(job.id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    await api.delete(`/jobs/${id}`);
    loadJobs();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold text-white">Job Descriptions</h2>
          <p className="text-sm text-slate-400">Create and configure role benchmarks for automated AI scoring.</p>
        </div>
        <button
          onClick={() => {
            setForm(EMPTY_FORM);
            setEditingId(null);
            setShowForm(!showForm);
          }}
          className="px-4 py-2 rounded-full bg-gradient-to-r from-violet-600 to-indigo-600 text-xs font-semibold text-white shadow-glow flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> New Job Role
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="glass-card rounded-2xl p-5 space-y-4">
          <h3 className="text-sm font-semibold text-white">
            {editingId ? 'Edit Job Description' : 'Publish New Job Role'}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <input
              type="text"
              required
              placeholder="Job Title (e.g. Senior AI Engineer)"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white"
            />
            <input
              type="text"
              placeholder="Department"
              value={form.department}
              onChange={(e) => setForm({ ...form, department: e.target.value })}
              className="px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white"
            />
            <input
              type="text"
              placeholder="Location"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className="px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white"
            />
          </div>

          <textarea
            rows={3}
            required
            placeholder="Job description and core responsibilities..."
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white"
          />

          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <input
              type="text"
              placeholder="Required Skills (comma separated)"
              value={form.required_skills}
              onChange={(e) => setForm({ ...form, required_skills: e.target.value })}
              className="px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white"
            />
            <input
              type="text"
              placeholder="Preferred Skills (comma separated)"
              value={form.preferred_skills}
              onChange={(e) => setForm({ ...form, preferred_skills: e.target.value })}
              className="px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white"
            />
            <input
              type="number"
              step="0.5"
              placeholder="Min Experience (yrs)"
              value={form.min_experience}
              onChange={(e) => setForm({ ...form, min_experience: e.target.value })}
              className="px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white"
            />
            <input
              type="text"
              placeholder="Education Requirement"
              value={form.education_req}
              onChange={(e) => setForm({ ...form, education_req: e.target.value })}
              className="px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-4 py-2 rounded-xl bg-white/5 text-xs text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-xs font-semibold text-white shadow-glow"
            >
              {editingId ? 'Save Changes' : 'Create & Score Pool'}
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {jobs.map((j) => (
          <div key={j.id} className="glass-card rounded-2xl p-5 flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[11px] uppercase tracking-wider text-violet-300">{j.department}</span>
                  <h3 className="text-lg font-semibold text-white mt-0.5">{j.title}</h3>
                </div>
                <div className="flex gap-1.5">
                  <button onClick={() => handleEdit(j)} className="p-1.5 rounded-lg bg-white/5 hover:bg-violet-500/20 text-slate-300">
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button onClick={() => handleDelete(j.id)} className="p-1.5 rounded-lg bg-white/5 hover:bg-rose-500/20 text-rose-300">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <p className="text-xs text-slate-400 mt-2 line-clamp-2">{j.description}</p>

              <div className="flex flex-wrap gap-1.5 mt-3">
                {(j.required_skills || []).map((s) => (
                  <span key={s} className="px-2 py-0.5 rounded-full text-[11px] bg-violet-500/15 text-violet-200 border border-violet-400/25">
                    {s}
                  </span>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs text-slate-400">
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-violet-300" /> {j.location}
              </span>
              <span>{j.min_experience}+ yrs • {j.education_req}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

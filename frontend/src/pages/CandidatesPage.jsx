import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Search, Filter, Eye, Trash2 } from 'lucide-react';
import api from '../services/api';

const STATUS_OPTIONS = ['All', 'New', 'Under Review', 'Shortlisted', 'Interview Scheduled', 'Rejected', 'Hired'];

export default function CandidatesPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [candidates, setCandidates] = useState([]);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [skill, setSkill] = useState('');
  const [status, setStatus] = useState('All');
  const [minExp, setMinExp] = useState('');
  const [minScore, setMinScore] = useState('');

  const fetchCandidates = () => {
    const params = {};
    if (search) params.search = search;
    if (skill) params.skill = skill;
    if (status && status !== 'All') params.status = status;
    if (minExp) params.min_exp = minExp;
    if (minScore) params.min_score = minScore;

    api.get('/candidates', { params }).then((res) => setCandidates(res.data.candidates || []));
  };

  useEffect(() => {
    fetchCandidates();
  }, [search, skill, status, minExp, minScore]);

  const handleStatusChange = async (id, newStatus) => {
    await api.put(`/candidates/${id}/status`, { status: newStatus });
    fetchCandidates();
  };

  const handleDelete = async (id) => {
    await api.delete(`/candidates/${id}`);
    fetchCandidates();
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-semibold text-white">Candidate Pipeline</h2>
        <p className="text-sm text-slate-400">Filter, evaluate, and manage candidate hiring stages.</p>
      </div>

      {/* Filters */}
      <div className="glass-card rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search name/company..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white"
          />
        </div>
        <div className="relative">
          <Filter className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Filter by skill (e.g. Python)"
            value={skill}
            onChange={(e) => setSkill(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white"
          />
        </div>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="px-3 py-2 rounded-xl bg-[#16142a] border border-white/10 text-xs text-white"
        >
          {STATUS_OPTIONS.map((st) => (
            <option key={st} value={st}>
              Status: {st}
            </option>
          ))}
        </select>
        <input
          type="number"
          placeholder="Min Experience (yrs)"
          value={minExp}
          onChange={(e) => setMinExp(e.target.value)}
          className="px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white"
        />
        <input
          type="number"
          placeholder="Min Match Score (%)"
          value={minScore}
          onChange={(e) => setMinScore(e.target.value)}
          className="px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white"
        />
      </div>

      {/* Candidate Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {candidates.length === 0 ? (
          <div className="col-span-full glass-card rounded-2xl p-8 text-center text-sm text-slate-400">
            No candidates match the current filters.
          </div>
        ) : (
          candidates.map((c) => (
            <div key={c.id} className="glass-card rounded-2xl p-4 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-semibold text-white">{c.full_name}</h3>
                    <p className="text-xs text-slate-400">
                      {c.email || 'No email'} • {c.years_of_experience} yrs exp
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-violet-500/20 text-violet-200 border border-violet-400/35">
                    {c.top_match_score}% Match
                  </span>
                </div>

                <div className="flex flex-wrap gap-1.5 mt-3">
                  {(c.skills || []).slice(0, 6).map((s) => (
                    <span key={s} className="px-2 py-0.5 rounded-full text-[11px] bg-white/5 text-slate-300 border border-white/10">
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-2">
                <select
                  value={c.status}
                  onChange={(e) => handleStatusChange(c.id, e.target.value)}
                  className="px-2.5 py-1.5 rounded-xl bg-[#16142a] border border-white/10 text-xs text-violet-200"
                >
                  {STATUS_OPTIONS.filter((s) => s !== 'All').map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => navigate(`/candidates/${c.id}`)}
                    className="px-3 py-1.5 rounded-xl bg-violet-600/30 hover:bg-violet-600/50 text-xs font-medium text-white flex items-center gap-1"
                  >
                    <Eye className="w-3.5 h-3.5" /> Details
                  </button>
                  <button
                    onClick={() => handleDelete(c.id)}
                    className="p-1.5 rounded-xl bg-white/5 hover:bg-rose-500/20 text-rose-300"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

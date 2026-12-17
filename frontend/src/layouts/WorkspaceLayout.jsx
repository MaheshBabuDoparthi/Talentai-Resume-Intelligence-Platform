import React, { useState, useEffect } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Home,
  UploadCloud,
  FileText,
  Users,
  Briefcase,
  Sparkles,
  BarChart3,
  UserCircle,
  Settings,
  Search,
  Plus,
  Bell,
  LogOut,
  Menu,
  X,
  CheckCircle2,
  Cpu,
} from 'lucide-react';
import { AreaChart, Area, ResponsiveContainer } from 'recharts';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const sparkData = [
  { v: 18 }, { v: 26 }, { v: 22 }, { v: 39 }, { v: 34 }, { v: 52 }, { v: 49 }, { v: 68 },
];

const navItems = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/upload', label: 'Upload Resumes', icon: UploadCloud },
  { to: '/resumes', label: 'Resume Vault', icon: FileText },
  { to: '/candidates', label: 'Candidates', icon: Users },
  { to: '/jobs', label: 'Job Descriptions', icon: Briefcase },
  { to: '/matching', label: 'AI Matching', icon: Sparkles },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/profile', label: 'Profile', icon: UserCircle },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function WorkspaceLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [recentResumes, setRecentResumes] = useState([]);
  const [stats, setStats] = useState({ total_resumes: 0, shortlisted_candidates: 0, average_match_score: 0 });

  useEffect(() => {
    api.get('/dashboard/stats')
      .then((res) => {
        setRecentResumes(res.data.recent_resumes || []);
        setStats(res.data.stats || {});
      })
      .catch(() => {});
  }, []);

  const handleGlobalSearch = (e) => {
    e.preventDefault();
    if (globalSearch.trim()) {
      navigate(`/candidates?search=${encodeURIComponent(globalSearch.trim())}`);
    }
  };

  return (
    <div className="min-h-screen p-2 md:p-4 flex items-stretch justify-center">
      <div className="w-full max-w-[1600px] glass-panel rounded-[28px] flex flex-col lg:flex-row overflow-hidden relative">
        {/* Mobile Header */}
        <div className="lg:hidden flex items-center justify-between px-4 py-3 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-glow">
              <Cpu className="w-5 h-5 text-white" />
            </div>
            <span className="font-semibold text-lg tracking-tight">ResumeXtracters</span>
          </div>
          <button onClick={() => setMobileOpen(!mobileOpen)} className="p-2 rounded-xl bg-white/5">
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Left Glass Sidebar */}
        <aside
          className={`${
            mobileOpen ? 'fixed inset-y-0 left-0 z-50 w-72 bg-[#0d0b1a]' : 'hidden'
          } lg:flex lg:w-64 flex-col justify-between p-4 border-r border-white/10 shrink-0`}
        >
          <div>
            <div className="flex items-center gap-3 px-2 py-2 mb-6">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-glow">
                <Cpu className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="font-semibold text-base tracking-tight text-white">ResumeXtracters</h1>
                <p className="text-[11px] text-violet-300/75">AI Talent Intelligence</p>
              </div>
            </div>

            <nav className="space-y-1">
              {navItems.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={to === '/'}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3.5 py-2.5 rounded-full text-sm font-medium transition-all ${
                      isActive
                        ? 'active-pill text-white'
                        : 'text-slate-400 hover:text-white hover:bg-white/5'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 text-violet-300" />
                  <span>{label}</span>
                </NavLink>
              ))}
            </nav>

            {/* Recent Extractions (inspired by Recent Chats) */}
            <div className="mt-7 pt-5 border-t border-white/10">
              <div className="flex items-center justify-between px-2 mb-2">
                <span className="text-xs font-medium text-slate-400">Recent Extractions</span>
                <button
                  onClick={() => navigate('/upload')}
                  className="text-violet-300 hover:text-white transition"
                  title="Upload Resume"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                {recentResumes.length === 0 ? (
                  <p className="text-xs text-slate-500 px-2">No resumes parsed yet</p>
                ) : (
                  recentResumes.map((r) => (
                    <button
                      key={r.id}
                      onClick={() => navigate(r.candidate_id ? `/candidates/${r.candidate_id}` : '/resumes')}
                      className="w-full text-left px-2.5 py-1.5 rounded-xl hover:bg-white/5 transition group"
                    >
                      <p className="text-xs font-medium text-slate-200 truncate group-hover:text-violet-300">
                        {r.candidate_name}
                      </p>
                      <p className="text-[10px] text-slate-500 truncate">{r.original_filename}</p>
                    </button>
                  ))
                )}
              </div>
            </div>
          </div>

          <button
            onClick={() => {
              logout();
              navigate('/login');
            }}
            className="mt-4 w-full flex items-center justify-between px-4 py-2.5 rounded-full bg-white/5 hover:bg-rose-500/15 border border-white/10 hover:border-rose-500/30 text-xs font-medium text-slate-300 hover:text-rose-200 transition"
          >
            <span>Sign Out</span>
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </aside>

        {/* Center Main Stage */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Top Bar */}
          <header className="px-5 py-3.5 border-b border-white/10 flex flex-wrap items-center justify-between gap-3">
            <form onSubmit={handleGlobalSearch} className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder="Search candidates, skills, companies..."
                className="w-full pl-10 pr-12 py-2 rounded-full bg-white/[0.04] border border-white/10 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-violet-400/60"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-slate-500 border border-white/10 px-1.5 py-0.5 rounded">
                ⌘K
              </span>
            </form>

            <div className="flex items-center gap-3">
              <button
                onClick={() => navigate('/upload')}
                className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-xs font-semibold text-white shadow-glow transition"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>New Screening</span>
              </button>
              <button
                onClick={() => navigate('/analytics')}
                className="w-9 h-9 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-slate-300 hover:text-white transition"
              >
                <Bell className="w-4 h-4" />
              </button>
              <button
                onClick={() => navigate('/profile')}
                className="flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full bg-white/5 border border-white/10 hover:border-violet-400/40 transition"
              >
                <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-violet-500 to-fuchsia-500 flex items-center justify-center text-xs font-bold">
                  {user?.full_name?.[0] || 'R'}
                </div>
                <span className="text-xs font-medium text-slate-200 hidden sm:inline">
                  {user?.full_name || 'Recruiter'}
                </span>
              </button>
            </div>
          </header>

          {/* Page Content */}
          <main className="flex-1 p-5 md:p-6 overflow-y-auto">
            <Outlet />
          </main>
        </div>

        {/* Right Intelligence Rail (inspired by reference image) */}
        <aside className="hidden xl:flex w-72 flex-col gap-4 p-4 border-l border-white/10 shrink-0">
          {/* Model Card */}
          <div className="glass-card rounded-2xl p-4 relative overflow-hidden">
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm font-semibold text-white flex items-center gap-1.5">
                Xtract-AI 4.2 <Sparkles className="w-3.5 h-3.5 text-violet-400" />
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                Active
              </span>
            </div>
            <p className="text-xs text-slate-400 mb-4">
              Hybrid NLP & explainable scoring engine for multi-format resumes.
            </p>
            <div className="h-24 rounded-xl bg-gradient-to-br from-violet-600/30 via-indigo-900/40 to-fuchsia-600/20 border border-violet-400/25 flex items-center justify-center relative">
              <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-violet-400 to-indigo-300 shadow-[0_0_30px_rgba(167,139,250,0.85)] animate-pulse" />
            </div>
          </div>

          {/* Capabilities Checklist */}
          <div className="glass-card rounded-2xl p-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300 mb-3">
              Capabilities
            </h3>
            <ul className="space-y-2.5 text-xs text-slate-300">
              {[
                'PDF & DOCX Text Extraction',
                'Skill & Experience Parsing',
                'Explainable 0–100% Matching',
                'Human-in-the-Loop Governance',
              ].map((cap) => (
                <li key={cap} className="flex items-center justify-between">
                  <span>{cap}</span>
                  <CheckCircle2 className="w-3.5 h-3.5 text-violet-400 shrink-0" />
                </li>
              ))}
            </ul>
          </div>

          {/* Pipeline Activity Sparkline */}
          <div className="glass-card rounded-2xl p-4 flex-1 flex flex-col justify-between">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300 mb-3">
                Pipeline Activity
              </h3>
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-400">Resumes Parsed</span>
                  <span className="font-semibold text-white">{stats.total_resumes ?? 0}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Shortlisted</span>
                  <span className="font-semibold text-violet-300">{stats.shortlisted_candidates ?? 0}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Avg Match Score</span>
                  <span className="font-semibold text-emerald-300">{stats.average_match_score ?? 0}%</span>
                </div>
              </div>
            </div>
            <div className="h-20 mt-3">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={sparkData}>
                  <defs>
                    <linearGradient id="railGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.65} />
                      <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <Area type="monotone" dataKey="v" stroke="#a78bfa" strokeWidth={2} fill="url(#railGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

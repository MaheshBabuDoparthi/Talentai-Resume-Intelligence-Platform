import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  UploadCloud,
  Sparkles,
  Briefcase,
  BarChart3,
  Paperclip,
  Send,
  Users,
  CheckCircle,
  XCircle,
  Clock,
  Award,
  FileText,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import api from '../services/api';

const PIE_COLORS = ['#8b5cf6', '#34d399', '#f59e0b', '#f43f5e', '#38bdf8'];

export default function DashboardPage() {
  const navigate = useNavigate();
  const [promptQuery, setPromptQuery] = useState('');
  const [stats, setStats] = useState({
    total_resumes: 0,
    total_candidates: 0,
    shortlisted_candidates: 0,
    rejected_candidates: 0,
    pending_reviews: 0,
    average_match_score: 0,
  });
  const [topCandidates, setTopCandidates] = useState([]);
  const [activities, setActivities] = useState([]);
  const [overview, setOverview] = useState({ uploads_over_time: [], status_distribution: [] });

  useEffect(() => {
    Promise.all([
      api.get('/dashboard/stats'),
      api.get('/dashboard/activity'),
      api.get('/analytics/overview'),
    ])
      .then(([statsRes, actRes, ovRes]) => {
        setStats(statsRes.data.stats);
        setTopCandidates(statsRes.data.top_candidates || []);
        setActivities(actRes.data.activities || []);
        setOverview(ovRes.data);
      })
      .catch(() => {});
  }, []);

  const handleCommandSubmit = (e) => {
    e.preventDefault();
    if (!promptQuery.trim()) {
      navigate('/matching');
      return;
    }
    navigate(`/candidates?search=${encodeURIComponent(promptQuery.trim())}`);
  };

  const statCards = [
    { label: 'Total Resumes', value: stats.total_resumes, icon: FileText, accent: 'text-violet-300' },
    { label: 'Candidates', value: stats.total_candidates, icon: Users, accent: 'text-indigo-300' },
    { label: 'Shortlisted', value: stats.shortlisted_candidates, icon: CheckCircle, accent: 'text-emerald-300' },
    { label: 'Pending Reviews', value: stats.pending_reviews, icon: Clock, accent: 'text-amber-300' },
    { label: 'Rejected', value: stats.rejected_candidates, icon: XCircle, accent: 'text-rose-300' },
    { label: 'Avg Match Score', value: `${stats.average_match_score}%`, icon: Award, accent: 'text-cyan-300' },
  ];

  const actionBento = [
    {
      title: 'Batch Parse Resumes',
      sub: 'PDF, DOCX & TXT extraction',
      icon: UploadCloud,
      onClick: () => navigate('/upload'),
    },
    {
      title: 'Run AI Match Matrix',
      sub: 'Score candidates vs JDs',
      icon: Sparkles,
      onClick: () => navigate('/matching'),
    },
    {
      title: 'Manage Job Roles',
      sub: 'Define required skills',
      icon: Briefcase,
      onClick: () => navigate('/jobs'),
    },
    {
      title: 'Pipeline Analytics',
      sub: 'Funnel & skill insights',
      icon: BarChart3,
      onClick: () => navigate('/analytics'),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Hero Command Box (Reference Image Centerpiece) */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center max-w-3xl mx-auto pt-2"
      >
        <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-white mb-5">
          Who are we hiring today?
        </h2>

        <form
          onSubmit={handleCommandSubmit}
          className="glass-card rounded-2xl p-3.5 text-left border border-violet-400/25 shadow-glow"
        >
          <textarea
            rows={2}
            value={promptQuery}
            onChange={(e) => setPromptQuery(e.target.value)}
            placeholder="Query talent pool by skill, role, or company (e.g., 'Python PyTorch AWS')..."
            className="w-full bg-transparent text-sm text-white placeholder-slate-400 resize-none focus:outline-none"
          />
          <div className="flex items-center justify-between pt-2 border-t border-white/10">
            <button
              type="button"
              onClick={() => navigate('/upload')}
              className="p-2 rounded-xl hover:bg-white/10 text-slate-300 transition flex items-center gap-1.5 text-xs"
            >
              <Paperclip className="w-4 h-4 text-violet-300" />
              <span>Attach Resumes</span>
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-xs font-semibold text-white flex items-center gap-1.5 shadow-glow"
            >
              <span>Screen Pool</span>
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>
        </form>

        {/* Quick Pills */}
        <div className="flex flex-wrap items-center justify-center gap-2 mt-3.5">
          {[
            { label: 'Upload Resumes', path: '/upload' },
            { label: 'Compare Top Matches', path: '/matching' },
            { label: 'Create Job Role', path: '/jobs' },
            { label: 'Review Shortlist', path: '/candidates' },
          ].map((pill) => (
            <button
              key={pill.label}
              onClick={() => navigate(pill.path)}
              className="px-3.5 py-1.5 rounded-full bg-white/[0.04] hover:bg-violet-500/20 border border-white/10 hover:border-violet-400/40 text-xs text-slate-300 hover:text-white transition"
            >
              {pill.label}
            </button>
          ))}
        </div>
      </motion.div>

      {/* 4 Bento Action Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {actionBento.map(({ title, sub, icon: Icon, onClick }) => (
          <button
            key={title}
            onClick={onClick}
            className="glass-card rounded-2xl p-4 text-left flex flex-col justify-between h-32 group"
          >
            <div>
              <p className="text-sm font-semibold text-white group-hover:text-violet-200">{title}</p>
              <p className="text-xs text-slate-400 mt-0.5">{sub}</p>
            </div>
            <div className="w-8 h-8 rounded-xl bg-violet-500/15 border border-violet-400/25 flex items-center justify-center text-violet-300">
              <Icon className="w-4 h-4" />
            </div>
          </button>
        ))}
      </div>

      {/* 6 Real-Time KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {statCards.map(({ label, value, icon: Icon, accent }) => (
          <div key={label} className="glass-card rounded-2xl p-3.5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] text-slate-400">{label}</span>
              <Icon className={`w-4 h-4 ${accent}`} />
            </div>
            <p className="text-xl font-bold text-white">{value}</p>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 glass-card rounded-2xl p-4">
          <h3 className="text-sm font-semibold text-white mb-3">Resume Ingestion Activity</h3>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={overview.uploads_over_time.length ? overview.uploads_over_time : [{ date: 'Today', uploads: stats.total_resumes }]}>
                <defs>
                  <linearGradient id="dashUploadGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#7c5cff" stopOpacity={0.65} />
                    <stop offset="95%" stopColor="#7c5cff" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} allowDecimals={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#121024', borderColor: '#4c1d95', borderRadius: 12, fontSize: 12 }}
                />
                <Area type="monotone" dataKey="uploads" stroke="#a78bfa" strokeWidth={2.5} fill="url(#dashUploadGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card rounded-2xl p-4">
          <h3 className="text-sm font-semibold text-white mb-3">Candidate Pipeline</h3>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={overview.status_distribution.length ? overview.status_distribution : [{ status: 'Empty', count: 1 }]}
                  dataKey="count"
                  nameKey="status"
                  innerRadius={45}
                  outerRadius={72}
                  paddingAngle={4}
                >
                  {(overview.status_distribution.length ? overview.status_distribution : [{ status: 'Empty' }]).map((_, idx) => (
                    <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#121024', borderColor: '#4c1d95', borderRadius: 12, fontSize: 12 }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Row: Top Matching Candidates & Audit Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="glass-card rounded-2xl p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-white">Top Matching Candidates</h3>
            <button onClick={() => navigate('/candidates')} className="text-xs text-violet-300 hover:underline">
              View all
            </button>
          </div>
          <div className="space-y-2.5">
            {topCandidates.length === 0 ? (
              <p className="text-xs text-slate-400">Upload resumes to populate candidate rankings.</p>
            ) : (
              topCandidates.map((c) => (
                <div
                  key={c.id}
                  onClick={() => navigate(`/candidates/${c.id}`)}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-white/[0.03] hover:bg-white/[0.07] cursor-pointer transition"
                >
                  <div>
                    <p className="text-sm font-medium text-white">{c.full_name}</p>
                    <p className="text-xs text-slate-400">
                      {c.years_of_experience} yrs exp • {(c.skills || []).slice(0, 3).join(', ')}
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-violet-500/20 text-violet-200 border border-violet-400/30">
                    {c.top_match_score}%
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="glass-card rounded-2xl p-4">
          <h3 className="text-sm font-semibold text-white mb-3">Recent System Activity</h3>
          <div className="space-y-2.5 max-h-56 overflow-y-auto">
            {activities.length === 0 ? (
              <p className="text-xs text-slate-400">No recent events logged.</p>
            ) : (
              activities.map((act) => (
                <div key={act.id} className="flex items-start justify-between text-xs border-b border-white/5 pb-2">
                  <div>
                    <p className="font-medium text-slate-200">{act.action}</p>
                    <p className="text-slate-400">{act.detail}</p>
                  </div>
                  <span className="text-[10px] text-slate-500 shrink-0">
                    {new Date(act.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

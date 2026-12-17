import React, { useEffect, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  Cell,
} from 'recharts';
import api from '../services/api';

const BAR_COLORS = ['#8b5cf6', '#6366f1', '#ec4899', '#10b981', '#38bdf8'];

export default function AnalyticsPage() {
  const [overview, setOverview] = useState({ uploads_over_time: [], status_distribution: [], job_distribution: [] });
  const [skills, setSkills] = useState([]);
  const [funnel, setFunnel] = useState([]);

  useEffect(() => {
    Promise.all([
      api.get('/analytics/overview'),
      api.get('/analytics/skills'),
      api.get('/analytics/recruitment-funnel'),
    ]).then(([ovRes, skRes, fnRes]) => {
      setOverview(ovRes.data);
      setSkills(skRes.data.skills || []);
      setFunnel(fnRes.data.funnel || []);
    });
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-white">Recruitment Intelligence & Analytics</h2>
        <p className="text-sm text-slate-400">Live telemetry across parsed resumes, skill supply, and conversion stages.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="glass-card rounded-2xl p-5">
          <h3 className="text-sm font-semibold text-white mb-4">Top Candidate Skills</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={skills} layout="vertical" margin={{ left: 25 }}>
                <XAxis type="number" stroke="#64748b" fontSize={11} allowDecimals={false} />
                <YAxis type="category" dataKey="skill" stroke="#cbd5e1" fontSize={11} width={85} />
                <Tooltip contentStyle={{ backgroundColor: '#121024', borderColor: '#4c1d95', borderRadius: 12, fontSize: 12 }} />
                <Bar dataKey="count" radius={[0, 8, 8, 0]}>
                  {skills.map((_, idx) => (
                    <Cell key={idx} fill={BAR_COLORS[idx % BAR_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card rounded-2xl p-5">
          <h3 className="text-sm font-semibold text-white mb-4">Recruitment Conversion Funnel</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={funnel}>
                <XAxis dataKey="stage" stroke="#cbd5e1" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} allowDecimals={false} />
                <Tooltip contentStyle={{ backgroundColor: '#121024', borderColor: '#4c1d95', borderRadius: 12, fontSize: 12 }} />
                <Bar dataKey="count" fill="#7c5cff" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card rounded-2xl p-5">
          <h3 className="text-sm font-semibold text-white mb-4">Job-Wise Average Match Score (%)</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={overview.job_distribution}>
                <XAxis dataKey="job" stroke="#cbd5e1" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} domain={[0, 100]} />
                <Tooltip contentStyle={{ backgroundColor: '#121024', borderColor: '#4c1d95', borderRadius: 12, fontSize: 12 }} />
                <Bar dataKey="avg_score" fill="#10b981" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card rounded-2xl p-5">
          <h3 className="text-sm font-semibold text-white mb-4">Resumes Uploaded Over Time</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={overview.uploads_over_time}>
                <XAxis dataKey="date" stroke="#cbd5e1" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} allowDecimals={false} />
                <Tooltip contentStyle={{ backgroundColor: '#121024', borderColor: '#4c1d95', borderRadius: 12, fontSize: 12 }} />
                <Area type="monotone" dataKey="uploads" stroke="#a78bfa" fill="#7c5cff" fillOpacity={0.3} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}

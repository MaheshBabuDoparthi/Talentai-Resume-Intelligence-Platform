import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Mail, Phone, Award, GraduationCap, Briefcase, Download } from 'lucide-react';
import api from '../services/api';

const STATUS_OPTIONS = ['New', 'Under Review', 'Shortlisted', 'Interview Scheduled', 'Rejected', 'Hired'];

export default function CandidateDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [candidate, setCandidate] = useState(null);

  const loadCandidate = () => {
    api.get(`/candidates/${id}`).then((res) => setCandidate(res.data.candidate));
  };

  useEffect(() => {
    loadCandidate();
  }, [id]);

  const handleStatusUpdate = async (status) => {
    await api.put(`/candidates/${id}/status`, { status });
    loadCandidate();
  };

  const handleDownload = async () => {
    if (!candidate?.resume_id) return;
    const res = await api.get(`/resumes/${candidate.resume_id}/download`, { responseType: 'blob' });
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const a = document.createElement('a');
    a.href = url;
    a.download = candidate.original_filename || 'resume.pdf';
    a.click();
  };

  if (!candidate) {
    return <p className="text-sm text-slate-400">Loading candidate profile...</p>;
  }

  return (
    <div className="space-y-6">
      <button
        onClick={() => navigate('/candidates')}
        className="inline-flex items-center gap-1.5 text-xs text-violet-300 hover:underline"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Candidates
      </button>

      {/* Header Card */}
      <div className="glass-card rounded-3xl p-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white">{candidate.full_name}</h2>
          <div className="flex flex-wrap items-center gap-4 mt-2 text-xs text-slate-300">
            {candidate.email && (
              <span className="flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-violet-300" /> {candidate.email}
              </span>
            )}
            {candidate.phone && (
              <span className="flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-violet-300" /> {candidate.phone}
              </span>
            )}
            <span>{candidate.years_of_experience} Years Experience</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={candidate.status}
            onChange={(e) => handleStatusUpdate(e.target.value)}
            className="px-3.5 py-2 rounded-xl bg-[#16142a] border border-violet-400/35 text-xs font-medium text-white"
          >
            {STATUS_OPTIONS.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
          <button
            onClick={handleDownload}
            className="px-4 py-2 rounded-xl bg-white/10 hover:bg-violet-500/25 text-xs font-medium text-white flex items-center gap-1.5"
          >
            <Download className="w-4 h-4" /> Original Resume
          </button>
        </div>
      </div>

      {/* Extracted Structured Entities */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="glass-card rounded-2xl p-5 space-y-3">
          <h3 className="text-sm font-semibold text-white">Extracted Skills</h3>
          <div className="flex flex-wrap gap-1.5">
            {(candidate.skills || []).map((s) => (
              <span key={s} className="px-2.5 py-1 rounded-full text-xs bg-violet-500/15 text-violet-200 border border-violet-400/25">
                {s}
              </span>
            ))}
          </div>
        </div>

        <div className="glass-card rounded-2xl p-5 space-y-3">
          <h3 className="text-sm font-semibold text-white flex items-center gap-2">
            <Briefcase className="w-4 h-4 text-violet-300" /> Work History
          </h3>
          <ul className="space-y-2 text-xs text-slate-300">
            {(candidate.work_experience || []).length ? (
              candidate.work_experience.map((w, i) => <li key={i}>• {w}</li>)
            ) : (
              <li className="text-slate-500">No structured roles parsed</li>
            )}
          </ul>
        </div>

        <div className="glass-card rounded-2xl p-5 space-y-3">
          <h3 className="text-sm font-semibold text-white flex items-center gap-2">
            <GraduationCap className="w-4 h-4 text-violet-300" /> Education & Certifications
          </h3>
          <ul className="space-y-2 text-xs text-slate-300">
            {(candidate.education || []).map((ed, i) => (
              <li key={i}>• {ed}</li>
            ))}
            {(candidate.certifications || []).map((cert, i) => (
              <li key={`c-${i}`} className="text-emerald-300 flex items-center gap-1">
                <Award className="w-3.5 h-3.5" /> {cert}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Role Match Breakdown */}
      <div className="glass-card rounded-2xl p-5 space-y-3">
        <h3 className="text-sm font-semibold text-white">Job Match Evaluations</h3>
        {(candidate.matches || []).length === 0 ? (
          <p className="text-xs text-slate-400">No job evaluations recorded yet.</p>
        ) : (
          <div className="space-y-3">
            {candidate.matches.map((m) => (
              <div key={m.id} className="p-4 rounded-2xl bg-white/[0.03] border border-white/10">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-semibold text-white">{m.job_title}</span>
                  <span className="px-3 py-0.5 rounded-full text-xs font-bold bg-violet-500/20 text-violet-200">
                    {m.overall_score}% • {m.classification}
                  </span>
                </div>
                <p className="text-xs text-slate-300">{m.summary}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Raw Extracted Text */}
      <div className="glass-card rounded-2xl p-5">
        <h3 className="text-sm font-semibold text-white mb-2">Raw Extracted Resume Text</h3>
        <pre className="text-xs text-slate-400 whitespace-pre-wrap font-mono bg-black/30 p-4 rounded-xl max-h-64 overflow-y-auto">
          {candidate.raw_text}
        </pre>
      </div>
    </div>
  );
}

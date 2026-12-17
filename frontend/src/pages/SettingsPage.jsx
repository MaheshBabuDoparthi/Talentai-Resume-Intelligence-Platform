import React, { useState } from 'react';
import { Sliders, ShieldCheck, Server } from 'lucide-react';

export default function SettingsPage() {
  const [weights, setWeights] = useState({ skills: 55, experience: 25, education: 20 });

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-white">Engine & Platform Settings</h2>
        <p className="text-sm text-slate-400">Configure scoring weights, AI fallback mode, and security policies.</p>
      </div>

      <div className="glass-card rounded-2xl p-5 space-y-4">
        <h3 className="text-sm font-semibold text-white flex items-center gap-2">
          <Sliders className="w-4 h-4 text-violet-300" /> Default Matching Weight Distribution
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div>
            <label className="text-slate-300 block mb-1">Skills Weight ({weights.skills}%)</label>
            <input
              type="range"
              min={20}
              max={80}
              value={weights.skills}
              onChange={(e) => setWeights({ ...weights, skills: Number(e.target.value) })}
              className="w-full accent-violet-500"
            />
          </div>
          <div>
            <label className="text-slate-300 block mb-1">Experience Weight ({weights.experience}%)</label>
            <input
              type="range"
              min={10}
              max={50}
              value={weights.experience}
              onChange={(e) => setWeights({ ...weights, experience: Number(e.target.value) })}
              className="w-full accent-violet-500"
            />
          </div>
          <div>
            <label className="text-slate-300 block mb-1">Education Weight ({weights.education}%)</label>
            <input
              type="range"
              min={5}
              max={40}
              value={weights.education}
              onChange={(e) => setWeights({ ...weights, education: Number(e.target.value) })}
              className="w-full accent-violet-500"
            />
          </div>
        </div>
      </div>

      <div className="glass-card rounded-2xl p-5 space-y-3 text-xs">
        <h3 className="text-sm font-semibold text-white flex items-center gap-2">
          <Server className="w-4 h-4 text-violet-300" /> AI Engine Architecture
        </h3>
        <p className="text-slate-300">
          • <strong>Primary Mode:</strong> Deterministic NLP & Taxonomy Parser (works offline with zero external API keys).
        </p>
        <p className="text-slate-300">
          • <strong>Optional LLM Enhancement:</strong> Set <code className="text-violet-300">AI_API_KEY</code> in <code className="text-violet-300">backend/.env</code> to enrich candidate summaries automatically.
        </p>
      </div>

      <div className="glass-card rounded-2xl p-5 space-y-2 text-xs">
        <h3 className="text-sm font-semibold text-white flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-300" /> Security & Human Oversight
        </h3>
        <p className="text-slate-400">
          JWT tokens expire after 7 days. Passwords are hashed with Werkzeug PBKDF2-SHA256. Uploaded files are validated by extension, size (16MB cap), and SHA-256 content hash.
        </p>
      </div>
    </div>
  );
}

import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { UploadCloud, FileText, CheckCircle2, AlertTriangle, X, Sparkles } from 'lucide-react';
import api from '../services/api';

export default function ResumeUploadPage() {
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [results, setResults] = useState([]);
  const [errors, setErrors] = useState([]);

  const handleFilesSelected = (selectedList) => {
    const valid = Array.from(selectedList).filter((f) =>
      ['pdf', 'docx', 'txt'].includes(f.name.split('.').pop().toLowerCase())
    );
    setFiles((prev) => [...prev, ...valid]);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    handleFilesSelected(e.dataTransfer.files);
  };

  const handleUpload = async () => {
    if (!files.length) return;
    setUploading(true);
    setProgress(20);
    setErrors([]);

    const formData = new FormData();
    files.forEach((f) => formData.append('files', f));

    try {
      const res = await api.post('/resumes/bulk-upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (evt) => {
          if (evt.total) {
            setProgress(Math.round((evt.loaded * 100) / evt.total));
          }
        },
      });
      setResults(res.data.processed || []);
      setErrors(res.data.errors || []);
      setFiles([]);
    } catch (err) {
      setErrors(err.response?.data?.errors || [err.response?.data?.error || 'Upload failed.']);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-white">Resume Upload & AI Extraction</h2>
        <p className="text-sm text-slate-400">
          Drag and drop single or bulk PDF, DOCX, or TXT resumes for instant structured entity parsing.
        </p>
      </div>

      {/* Dropzone */}
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        className="glass-card rounded-3xl p-10 border-2 border-dashed border-violet-400/35 hover:border-violet-400 text-center cursor-pointer transition"
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          accept=".pdf,.docx,.txt"
          className="hidden"
          onChange={(e) => handleFilesSelected(e.target.files)}
        />
        <div className="w-14 h-14 rounded-2xl bg-violet-500/20 border border-violet-400/30 flex items-center justify-center mx-auto mb-4 shadow-glow">
          <UploadCloud className="w-7 h-7 text-violet-300" />
        </div>
        <p className="text-base font-semibold text-white">Drop resumes here or click to browse</p>
        <p className="text-xs text-slate-400 mt-1">
          Supports PDF, DOCX, and TXT up to 16MB • SHA-256 duplicate protection enabled
        </p>
      </div>

      {/* Selected Queue */}
      {files.length > 0 && (
        <div className="glass-card rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-300">Ready to Extract ({files.length} files)</span>
            <button
              onClick={handleUpload}
              disabled={uploading}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-xs font-semibold text-white shadow-glow flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{uploading ? `Extracting (${progress}%)...` : 'Start AI Extraction'}</span>
            </button>
          </div>
          <div className="space-y-2">
            {files.map((f, idx) => (
              <div key={idx} className="flex items-center justify-between px-3 py-2 rounded-xl bg-white/5 text-xs">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-violet-300" />
                  <span className="text-slate-200">{f.name}</span>
                  <span className="text-slate-500">({(f.size / 1024).toFixed(1)} KB)</span>
                </div>
                <button
                  onClick={() => setFiles(files.filter((_, i) => i !== idx))}
                  className="text-slate-400 hover:text-rose-300"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Errors */}
      {errors.length > 0 && (
        <div className="p-4 rounded-2xl bg-rose-500/15 border border-rose-500/35 space-y-1">
          {errors.map((err, i) => (
            <p key={i} className="text-xs text-rose-200 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" /> {err}
            </p>
          ))}
        </div>
      )}

      {/* Extracted Results */}
      {results.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-emerald-300 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" /> Successfully Extracted {results.length} Candidate(s)
          </h3>
          {results.map(({ candidate }) => (
            <div key={candidate.id} className="glass-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h4 className="text-base font-semibold text-white">{candidate.full_name}</h4>
                <p className="text-xs text-slate-400">
                  {candidate.email || 'No email'} • {candidate.years_of_experience} yrs exp
                </p>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {(candidate.skills || []).slice(0, 7).map((s) => (
                    <span key={s} className="px-2 py-0.5 rounded-full text-[11px] bg-violet-500/15 text-violet-200 border border-violet-400/25">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
              <button
                onClick={() => navigate(`/candidates/${candidate.id}`)}
                className="px-4 py-2 rounded-xl bg-white/10 hover:bg-violet-500/25 text-xs font-medium text-white transition"
              >
                Open Candidate Profile
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText, Download, Trash2, Eye, UploadCloud } from 'lucide-react';
import api from '../services/api';

export default function ResumeManagementPage() {
  const navigate = useNavigate();
  const [resumes, setResumes] = useState([]);

  const loadResumes = () => {
    api.get('/resumes').then((res) => setResumes(res.data.resumes || []));
  };

  useEffect(() => {
    loadResumes();
  }, []);

  const handleDownload = async (resume) => {
    const res = await api.get(`/resumes/${resume.id}/download`, { responseType: 'blob' });
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const a = document.createElement('a');
    a.href = url;
    a.download = resume.original_filename;
    a.click();
  };

  const handleDelete = async (id) => {
    await api.delete(`/resumes/${id}`);
    loadResumes();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold text-white">Resume Vault</h2>
          <p className="text-sm text-slate-400">Manage uploaded source documents and parsed records.</p>
        </div>
        <button
          onClick={() => navigate('/upload')}
          className="px-4 py-2 rounded-full bg-gradient-to-r from-violet-600 to-indigo-600 text-xs font-semibold text-white shadow-glow flex items-center gap-1.5"
        >
          <UploadCloud className="w-4 h-4" /> Upload Resumes
        </button>
      </div>

      <div className="glass-card rounded-2xl overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-white/10 text-xs uppercase text-slate-400">
            <tr>
              <th className="py-3.5 px-4">File Name</th>
              <th className="py-3.5 px-4">Extracted Candidate</th>
              <th className="py-3.5 px-4">Format</th>
              <th className="py-3.5 px-4">Status</th>
              <th className="py-3.5 px-4">Uploaded</th>
              <th className="py-3.5 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5 text-xs">
            {resumes.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-slate-400">
                  No resumes uploaded yet.
                </td>
              </tr>
            ) : (
              resumes.map((r) => (
                <tr key={r.id} className="hover:bg-white/[0.03]">
                  <td className="py-3.5 px-4 font-medium text-white flex items-center gap-2">
                    <FileText className="w-4 h-4 text-violet-300 shrink-0" />
                    {r.original_filename}
                  </td>
                  <td className="py-3.5 px-4 text-slate-200">{r.candidate_name}</td>
                  <td className="py-3.5 px-4">
                    <span className="px-2 py-0.5 rounded bg-white/10 text-slate-300">{r.file_type}</span>
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                      {r.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-slate-400">
                    {new Date(r.uploaded_at).toLocaleDateString()}
                  </td>
                  <td className="py-3.5 px-4 text-right space-x-2">
                    {r.candidate_id && (
                      <button
                        onClick={() => navigate(`/candidates/${r.candidate_id}`)}
                        className="p-1.5 rounded-lg bg-white/5 hover:bg-violet-500/20 text-violet-300"
                        title="View Candidate"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      onClick={() => handleDownload(r)}
                      className="p-1.5 rounded-lg bg-white/5 hover:bg-indigo-500/20 text-indigo-300"
                      title="Download Original"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(r.id)}
                      className="p-1.5 rounded-lg bg-white/5 hover:bg-rose-500/20 text-rose-300"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

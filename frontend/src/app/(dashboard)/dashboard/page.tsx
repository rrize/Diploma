'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import { fetchUserAnalyses, deleteAnalysis } from '@/lib/api';
import { AnalysisResult } from '@/types';
import toast from 'react-hot-toast';
import {
  Plus,
  Trash2,
  ChevronRight,
  Loader2,
  FileCode2,
  AlertCircle,
} from 'lucide-react';
import clsx from 'clsx';

function scoreColor(score: number) {
  if (score >= 8) return 'text-emerald-600 bg-emerald-50';
  if (score >= 5) return 'text-amber-600 bg-amber-50';
  return 'text-red-600 bg-red-50';
}

function formatDate(ts: AnalysisResult['createdAt']) {
  if (!ts) return '';
  const date =
    typeof ts === 'string'
      ? new Date(ts)
      : new Date((ts as { seconds: number }).seconds * 1000);
  return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [analyses, setAnalyses] = useState<AnalysisResult[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUserAnalyses()
      .then(setAnalyses)
      .catch(() => toast.error('Failed to load analyses'))
      .finally(() => setLoading(false));
  }, []);

  async function handleDelete(id: string) {
    if (!confirm('Delete this analysis?')) return;
    try {
      await deleteAnalysis(id);
      setAnalyses((prev) => prev.filter((a) => a.id !== id));
      toast.success('Analysis deleted');
    } catch {
      toast.error('Failed to delete');
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-semibold text-slate-800">
            Welcome back, {user?.displayName ?? user?.email}
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">Your code analysis history</p>
        </div>
        <Link href="/analysis/new" className="btn-primary">
          <Plus className="w-4 h-4" /> New Analysis
        </Link>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
        </div>
      ) : analyses.length === 0 ? (
        <div className="card p-12 flex flex-col items-center text-center">
          <FileCode2 className="w-10 h-10 text-slate-300 mb-3" />
          <p className="font-medium text-slate-600">No analyses yet</p>
          <p className="text-sm text-slate-400 mt-1">
            Submit your first code snippet to get started
          </p>
          <Link href="/analysis/new" className="btn-primary mt-5">
            <Plus className="w-4 h-4" /> Start analyzing
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {analyses.map((a) => (
            <div
              key={a.id}
              className="card p-4 flex items-center gap-4 hover:shadow-md transition-shadow"
            >
              <span
                className={clsx(
                  'text-sm font-bold px-2.5 py-1 rounded-lg min-w-[44px] text-center',
                  scoreColor(a.overallScore)
                )}
              >
                {a.overallScore}/10
              </span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 capitalize">
                    {a.language}
                  </span>
                  <span className="text-xs text-slate-400">{formatDate(a.createdAt)}</span>
                  {a.issues.some((i) => i.severity === 'error') && (
                    <AlertCircle className="w-3.5 h-3.5 text-red-500" />
                  )}
                </div>
                <p className="text-sm text-slate-700 mt-1 truncate">{a.summary}</p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  onClick={() => handleDelete(a.id)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <Link
                  href={`/analysis/${a.id}`}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

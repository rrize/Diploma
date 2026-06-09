'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { fetchAnalysis } from '@/lib/api';
import { AnalysisResult } from '@/types';
import AnalysisReport from '@/components/AnalysisReport';
import toast from 'react-hot-toast';
import { Loader2, ArrowLeft, Code2 } from 'lucide-react';
import Link from 'next/link';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';

export default function AnalysisDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [showOriginal, setShowOriginal] = useState(false);

  useEffect(() => {
    fetchAnalysis(id)
      .then(setResult)
      .catch(() => {
        toast.error('Analysis not found');
        router.push('/dashboard');
      })
      .finally(() => setLoading(false));
  }, [id, router]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!result) return null;

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <Link
          href="/dashboard"
          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-semibold text-slate-800">Analysis Result</h1>
            <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 capitalize">
              {result.language}
            </span>
          </div>
        </div>
        <Link href="/analysis/new" className="btn-primary text-xs px-3 py-1.5">
          New Analysis
        </Link>
      </div>

      {/* Original code toggle */}
      <div className="card mb-6 overflow-hidden">
        <button
          onClick={() => setShowOriginal((v) => !v)}
          className="w-full flex items-center gap-2 px-5 py-3.5 text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors"
        >
          <Code2 className="w-4 h-4" />
          Original Code
          <span className="ml-auto text-xs text-slate-400">
            {showOriginal ? 'Hide' : 'Show'}
          </span>
        </button>
        {showOriginal && (
          <SyntaxHighlighter
            language={result.language}
            style={vscDarkPlus}
            customStyle={{ margin: 0, borderRadius: 0, fontSize: '0.8rem' }}
            showLineNumbers
          >
            {result.code}
          </SyntaxHighlighter>
        )}
      </div>

      <AnalysisReport result={result} />
    </div>
  );
}

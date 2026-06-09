'use client';

import { useState } from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { AnalysisResult, IssueSeverity } from '@/types';
import IssueCard from './IssueCard';
import { CheckCircle2, Copy, ChevronDown, ChevronUp } from 'lucide-react';
import toast from 'react-hot-toast';
import clsx from 'clsx';

const scoreColor = (score: number) => {
  if (score >= 8) return 'text-emerald-600';
  if (score >= 5) return 'text-amber-600';
  return 'text-red-600';
};

const scoreLabel = (score: number) => {
  if (score >= 8) return 'Good';
  if (score >= 6) return 'Acceptable';
  if (score >= 4) return 'Needs work';
  return 'Poor';
};

function countBySeverity(issues: AnalysisResult['issues'], severity: IssueSeverity) {
  return issues.filter((i) => i.severity === severity).length;
}

export default function AnalysisReport({ result }: { result: AnalysisResult }) {
  const [showImproved, setShowImproved] = useState(false);

  async function copyCode() {
    await navigator.clipboard.writeText(result.improvedCode);
    toast.success('Copied to clipboard');
  }

  const errors = countBySeverity(result.issues, 'error');
  const warnings = countBySeverity(result.issues, 'warning');
  const infos = countBySeverity(result.issues, 'info');

  return (
    <div className="flex flex-col gap-6">
      {/* Score + summary */}
      <div className="card p-6 flex flex-col sm:flex-row gap-6">
        <div className="flex flex-col items-center justify-center min-w-[100px]">
          <span className={clsx('text-5xl font-bold', scoreColor(result.overallScore))}>
            {result.overallScore}
          </span>
          <span className="text-xs text-slate-500 mt-1">/ 10</span>
          <span className={clsx('text-xs font-medium mt-1', scoreColor(result.overallScore))}>
            {scoreLabel(result.overallScore)}
          </span>
        </div>
        <div className="flex-1">
          <h3 className="font-semibold text-slate-800 mb-2">Summary</h3>
          <p className="text-sm text-slate-600 leading-relaxed">{result.summary}</p>
          <div className="flex gap-4 mt-4 text-xs">
            {errors > 0 && (
              <span className="flex items-center gap-1 text-red-600 font-medium">
                <span className="w-2 h-2 rounded-full bg-red-500" />
                {errors} error{errors !== 1 ? 's' : ''}
              </span>
            )}
            {warnings > 0 && (
              <span className="flex items-center gap-1 text-amber-600 font-medium">
                <span className="w-2 h-2 rounded-full bg-amber-500" />
                {warnings} warning{warnings !== 1 ? 's' : ''}
              </span>
            )}
            {infos > 0 && (
              <span className="flex items-center gap-1 text-blue-600 font-medium">
                <span className="w-2 h-2 rounded-full bg-blue-500" />
                {infos} suggestion{infos !== 1 ? 's' : ''}
              </span>
            )}
            {result.issues.length === 0 && (
              <span className="flex items-center gap-1 text-emerald-600 font-medium">
                <CheckCircle2 className="w-3.5 h-3.5" /> No issues found
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Issues */}
      {result.issues.length > 0 && (
        <section>
          <h3 className="font-semibold text-slate-800 mb-3">
            Issues ({result.issues.length})
          </h3>
          <div className="flex flex-col gap-3">
            {result.issues.map((issue, i) => (
              <IssueCard key={i} issue={issue} />
            ))}
          </div>
        </section>
      )}

      {/* Improved code */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-slate-800">Improved Code</h3>
          <div className="flex items-center gap-2">
            <button
              onClick={copyCode}
              className="btn-secondary text-xs px-2.5 py-1.5"
            >
              <Copy className="w-3.5 h-3.5" /> Copy
            </button>
            <button
              onClick={() => setShowImproved((v) => !v)}
              className="btn-secondary text-xs px-2.5 py-1.5"
            >
              {showImproved ? (
                <>
                  <ChevronUp className="w-3.5 h-3.5" /> Hide
                </>
              ) : (
                <>
                  <ChevronDown className="w-3.5 h-3.5" /> Show
                </>
              )}
            </button>
          </div>
        </div>
        {showImproved && (
          <div className="rounded-xl overflow-hidden border border-slate-200">
            <SyntaxHighlighter
              language={result.language}
              style={vscDarkPlus}
              customStyle={{ margin: 0, borderRadius: 0, fontSize: '0.8rem' }}
              showLineNumbers
            >
              {result.improvedCode}
            </SyntaxHighlighter>
          </div>
        )}
      </section>
    </div>
  );
}

'use client';

import { Issue, IssueType, IssueSeverity } from '@/types';
import { AlertTriangle, AlertCircle, Info, Wrench } from 'lucide-react';
import clsx from 'clsx';

const severityConfig: Record<
  IssueSeverity,
  { icon: React.ReactNode; label: string; classes: string }
> = {
  error: {
    icon: <AlertCircle className="w-4 h-4" />,
    label: 'Error',
    classes: 'bg-red-50 border-red-200 text-red-700',
  },
  warning: {
    icon: <AlertTriangle className="w-4 h-4" />,
    label: 'Warning',
    classes: 'bg-amber-50 border-amber-200 text-amber-700',
  },
  info: {
    icon: <Info className="w-4 h-4" />,
    label: 'Info',
    classes: 'bg-blue-50 border-blue-200 text-blue-700',
  },
};

const typeColors: Record<IssueType, string> = {
  syntax: 'bg-purple-100 text-purple-700',
  logic: 'bg-red-100 text-red-700',
  performance: 'bg-orange-100 text-orange-700',
  style: 'bg-slate-100 text-slate-600',
  security: 'bg-pink-100 text-pink-700',
};

export default function IssueCard({ issue }: { issue: Issue }) {
  const sev = severityConfig[issue.severity];

  return (
    <div className={clsx('rounded-lg border p-4', sev.classes)}>
      <div className="flex items-start gap-3">
        <span className="mt-0.5">{sev.icon}</span>
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            <span className={clsx('text-xs font-medium px-2 py-0.5 rounded-full', typeColors[issue.type])}>
              {issue.type}
            </span>
            {issue.line !== null && (
              <span className="text-xs opacity-70">Line {issue.line}</span>
            )}
          </div>
          <p className="text-sm font-medium">{issue.description}</p>
          <div className="mt-2 flex items-start gap-1.5 text-sm opacity-80">
            <Wrench className="w-3.5 h-3.5 mt-0.5 shrink-0" />
            <span>{issue.suggestion}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

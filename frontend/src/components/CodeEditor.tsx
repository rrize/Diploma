'use client';

import MonacoEditor from '@monaco-editor/react';
import { SUPPORTED_LANGUAGES } from '@/types';
import { useState } from 'react';

interface CodeEditorProps {
  code: string;
  language: string;
  onCodeChange: (value: string) => void;
  onLanguageChange: (lang: string) => void;
}

// Monaco uses different identifiers for some languages
const monacoLangMap: Record<string, string> = {
  csharp: 'csharp',
  cpp: 'cpp',
  c: 'c',
};

export default function CodeEditor({
  code,
  language,
  onCodeChange,
  onLanguageChange,
}: CodeEditorProps) {
  const [editorReady, setEditorReady] = useState(false);
  const monacoLang = monacoLangMap[language] ?? language;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <label className="text-xs font-medium text-slate-700 shrink-0">Language</label>
        <select
          className="input max-w-[180px]"
          value={language}
          onChange={(e) => onLanguageChange(e.target.value)}
        >
          {SUPPORTED_LANGUAGES.map((l) => (
            <option key={l.value} value={l.value}>
              {l.label}
            </option>
          ))}
        </select>
        <span className="text-xs text-slate-400 ml-auto">
          {code.split('\n').length} lines · {code.length} chars
        </span>
      </div>

      <div className="rounded-xl overflow-hidden border border-slate-200 bg-[#1e1e1e]">
        {!editorReady && (
          <div className="h-72 flex items-center justify-center text-slate-500 text-sm">
            Loading editor…
          </div>
        )}
        <MonacoEditor
          height="400px"
          language={monacoLang}
          value={code}
          theme="vs-dark"
          onChange={(v) => onCodeChange(v ?? '')}
          onMount={() => setEditorReady(true)}
          options={{
            minimap: { enabled: false },
            fontSize: 13,
            lineNumbers: 'on',
            scrollBeyondLastLine: false,
            wordWrap: 'on',
            padding: { top: 12 },
          }}
        />
      </div>
    </div>
  );
}

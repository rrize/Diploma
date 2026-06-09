'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import { createAnalysis } from '@/lib/api';
import toast from 'react-hot-toast';
import { Loader2, Sparkles } from 'lucide-react';

const CodeEditor = dynamic(() => import('@/components/CodeEditor'), { ssr: false });

const PLACEHOLDER: Record<string, string> = {
  javascript: `function calculateTotal(items) {
  var total = 0
  for (var i = 0; i <= items.length; i++) {
    total = total + items[i].price
  }
  return total
}`,
  python: `def calculate_total(items):
    total = 0
    for i in range(len(items) + 1):
        total = total + items[i]['price']
    return total`,
  typescript: `function greet(name) {
  console.log('Hello, ' + name)
}`,
};

export default function NewAnalysisPage() {
  const [code, setCode] = useState(PLACEHOLDER.javascript);
  const [language, setLanguage] = useState('javascript');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  function handleLanguageChange(lang: string) {
    setLanguage(lang);
    if (PLACEHOLDER[lang]) setCode(PLACEHOLDER[lang]);
  }

  async function handleSubmit() {
    if (!code.trim()) {
      toast.error('Please enter some code to analyze');
      return;
    }
    setLoading(true);
    try {
      const result = await createAnalysis(code, language);
      toast.success('Analysis complete!');
      router.push(`/analysis/${result.id}`);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Analysis failed';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-slate-800">New Analysis</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Paste your code and click Analyze to get detailed feedback
        </p>
      </div>

      <div className="card p-6">
        <CodeEditor
          code={code}
          language={language}
          onCodeChange={setCode}
          onLanguageChange={handleLanguageChange}
        />

        <div className="mt-5 flex items-center justify-between">
          <p className="text-xs text-slate-400">Max 50 000 characters</p>
          <button
            onClick={handleSubmit}
            disabled={loading || !code.trim()}
            className="btn-primary px-6"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> Analyzing…
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" /> Analyze
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

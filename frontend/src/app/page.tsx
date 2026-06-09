'use client';

import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import { Code2, Shield, Zap, BarChart3, ArrowRight, Plus, LayoutDashboard, LogOut } from 'lucide-react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';

const features = [
  {
    icon: <Code2 className="w-6 h-6 text-blue-600" />,
    title: 'Multi-language Support',
    description: 'Analyze JavaScript, TypeScript, Python, Java, Go, Rust, and 10+ more languages.',
  },
  {
    icon: <Shield className="w-6 h-6 text-blue-600" />,
    title: 'Issue Categorization',
    description: 'Issues are classified as syntax, logic, performance, style, or security problems.',
  },
  {
    icon: <Zap className="w-6 h-6 text-blue-600" />,
    title: 'Instant Feedback',
    description: 'Get AI-powered analysis in seconds with concrete suggestions and improved code.',
  },
  {
    icon: <BarChart3 className="w-6 h-6 text-blue-600" />,
    title: 'Quality Score',
    description: 'Each analysis produces an overall code quality score from 1 to 10.',
  },
];

export default function HomePage() {
  const { user, logout } = useAuth();
  const router = useRouter();

  async function handleLogout() {
    await logout();
    toast.success('Signed out');
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Nav */}
      <header className="border-b border-slate-200 bg-white">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
          <span className="font-bold text-blue-600 text-lg">CodeLens</span>
          <div className="flex items-center gap-3">
            {user ? (
              <>
                <Link href="/dashboard" className="btn-secondary text-xs px-3 py-1.5">
                  <LayoutDashboard className="w-4 h-4" /> Dashboard
                </Link>
                <Link href="/analysis/new" className="btn-primary text-xs px-3 py-1.5">
                  <Plus className="w-4 h-4" /> New Analysis
                </Link>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 px-3 py-1.5 rounded-lg hover:bg-slate-100 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </>
            ) : (
              <>
                <Link href="/login" className="btn-secondary text-xs px-3 py-1.5">
                  Sign in
                </Link>
                <Link href="/register" className="btn-primary text-xs px-3 py-1.5">
                  Get started
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero */}
      <main className="flex-1">
        <section className="max-w-6xl mx-auto px-4 pt-20 pb-16 text-center">
          <span className="inline-block mb-4 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-medium border border-blue-100">
            Powered by Claude AI
          </span>
          <h1 className="text-5xl font-bold text-slate-900 leading-tight mb-5">
            Smarter Code Reviews,
            <br />
            <span className="text-blue-600">Instantly</span>
          </h1>
          <p className="text-lg text-slate-500 max-w-2xl mx-auto mb-8">
            Paste your code, choose a language, and receive a detailed analysis — bugs,
            style issues, security vulnerabilities, and a fully improved version.
          </p>
          <div className="flex items-center justify-center gap-3">
            {user ? (
              <>
                <Link href="/analysis/new" className="btn-primary px-6 py-2.5">
                  <Plus className="w-4 h-4" /> New Analysis
                </Link>
                <Link href="/dashboard" className="btn-secondary px-6 py-2.5">
                  <LayoutDashboard className="w-4 h-4" /> My Analyses
                </Link>
              </>
            ) : (
              <>
                <Link href="/register" className="btn-primary px-6 py-2.5">
                  Start analyzing <ArrowRight className="w-4 h-4" />
                </Link>
                <Link href="/login" className="btn-secondary px-6 py-2.5">
                  Sign in
                </Link>
              </>
            )}
          </div>
        </section>

        {/* Features */}
        <section className="max-w-6xl mx-auto px-4 pb-24">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((f) => (
              <div key={f.title} className="card p-5">
                <div className="mb-3 w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center">
                  {f.icon}
                </div>
                <h3 className="font-semibold text-slate-800 mb-1">{f.title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{f.description}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 py-6 text-center text-xs text-slate-400">
        CodeLens — Diploma Project © {new Date().getFullYear()}
      </footer>
    </div>
  );
}

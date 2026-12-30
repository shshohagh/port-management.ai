import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Lock, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { IpcLogo } from './IpcLogo';

const HERO_IMAGE = '/src/assets/images/port_terminal_hero_1798538637684.jpg';

export const LoginPage: React.FC = () => {
  const { signInWithGoogle, continueWorkspacePreview } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [imgFailed, setImgFailed] = useState(false);

  const handleGoogleLogin = async () => {
    setError(null);
    setLoading(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to complete Google sign-in.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F3F5FA] flex items-center justify-center p-4 lg:p-8">
      <div className="w-full max-w-5xl bg-white rounded-2xl border border-[#E5EAF3] shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Left Visual Panel */}
        <div className="relative lg:col-span-7 min-h-[260px] lg:min-h-[560px] bg-slate-900 flex flex-col justify-between p-8 text-white overflow-hidden">
          {!imgFailed ? (
            <img
              src={HERO_IMAGE}
              alt="IPC Port Company automated container terminal with RTG cranes"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="absolute inset-0 w-full h-full object-cover"
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-[#1E3A8A] via-[#1E40AF] to-[#0F172A]" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-900/45 to-slate-900/25" />

          <div className="relative z-10 flex items-center justify-between">
            <div className="bg-white/95 px-3 py-2 rounded-xl shadow-sm">
              <IpcLogo />
            </div>
          </div>

          <div className="relative z-10 space-y-4">
            <h1 className="text-2xl lg:text-3xl font-bold tracking-tight leading-tight text-balance">
              Enterprise ERP Inspection Management System
            </h1>
            <p className="text-sm text-slate-200 max-w-md leading-relaxed">
              Monitor daily equipment inspections, breakdown root causes, branch readiness, and maintenance work orders across IPC Port Company terminals.
            </p>
            <div className="flex flex-wrap gap-x-6 gap-y-2 pt-2 text-xs text-slate-200">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                Firebase Auth & Firestore Sync
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-sky-400" />
                Role-Based Access Control
              </span>
            </div>
          </div>
        </div>

        {/* Right Sign-In Panel */}
        <div className="lg:col-span-5 p-8 lg:p-10 flex flex-col justify-center">
          <div className="mb-8">
            <div className="w-10 h-10 rounded-xl bg-[#EEF2FF] text-[#3B5BDB] flex items-center justify-center mb-4">
              <Lock className="w-5 h-5" />
            </div>
            <h2 className="text-xl font-bold text-slate-900">Sign in to IPC ERP</h2>
            <p className="text-sm text-slate-500 mt-1.5">
              Authenticate with your corporate Google account to sync dashboard layouts and inspection records.
            </p>
          </div>

          {error && (
            <div className="mb-5 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
              {error}
            </div>
          )}

          <div className="space-y-3">
            <button
              onClick={handleGoogleLogin}
              disabled={loading}
              className="w-full h-11 px-4 rounded-xl bg-[#3B5BDB] hover:bg-[#324EC2] disabled:opacity-60 text-white text-sm font-semibold flex items-center justify-center gap-2.5 transition-colors cursor-pointer"
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10 5.35 0 9.25-3.67 9.25-9.09 0-1.15-.15-1.81-.15-1.81Z" />
              </svg>
              {loading ? 'Signing in...' : 'Continue with Google'}
            </button>

            <div className="relative py-2">
              <div className="border-t border-slate-200" />
              <span className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white px-3 text-xs text-slate-400">
                or
              </span>
            </div>

            <button
              onClick={continueWorkspacePreview}
              className="w-full h-11 px-4 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-800 text-sm font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              Open Inspection Dashboard
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <p className="text-[11px] text-slate-400 mt-8 leading-relaxed">
            Authorized personnel only. All inspection changes and layout preferences are scoped by your assigned RBAC role (Admin, Manager, Supervisor, Operator).
          </p>
        </div>
      </div>
    </div>
  );
};

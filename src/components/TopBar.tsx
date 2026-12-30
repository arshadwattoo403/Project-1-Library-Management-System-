import React from 'react';
import { ArrowLeftRight, GraduationCap, LogOut, RotateCcw, ShieldCheck } from 'lucide-react';
import { useLibrary } from '../context/useLibrary';
import { PtutEmblem } from './PtutEmblem';

export const TopBar: React.FC = () => {
  const { state, session, loginAsRole, switchStudentDemo, logout, resetDemoData } = useLibrary();

  if (!session) return null;

  const isLibrarian = session.role === 'librarian';
  const activeStudent = state.students.find((s) => s.rollNo === session.studentRollNo);
  const pendingRequestsCount = state.requests.filter((r) => r.status === 'pending').length;

  return (
    <header className="no-print sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <PtutEmblem size="sm" />
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-sm font-bold tracking-tight text-slate-900 sm:text-base">
                Library Management System
              </h1>
              <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-700 ring-1 ring-indigo-200">
                Project #101
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Dept. of Software Engineering Technology • Project 1 (Lab)
            </p>
          </div>
        </div>

        {/* Right Controls: Role Switcher, Student Selector, Reset, Logout */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Active Role Pill & Quick Switcher */}
          <div className="flex items-center rounded-lg border border-slate-200 bg-slate-100 p-0.5">
            <button
              type="button"
              onClick={() => loginAsRole('librarian')}
              className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition ${
                isLibrarian
                  ? 'bg-indigo-700 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Librarian</span>
              {pendingRequestsCount > 0 && (
                <span
                  className={`rounded-full px-1.5 py-0.2 text-[10px] font-bold ${
                    isLibrarian ? 'bg-amber-400 text-slate-900' : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {pendingRequestsCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => loginAsRole('student', session.studentRollNo)}
              className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition ${
                !isLibrarian
                  ? 'bg-teal-700 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <GraduationCap className="h-3.5 w-3.5" />
              <span>Student</span>
            </button>
          </div>

          {/* Student Demo Switcher when in Student mode */}
          {!isLibrarian && (
            <div className="flex items-center gap-1.5 rounded-lg border border-violet-200 bg-violet-50/70 px-2.5 py-1 text-xs">
              <ArrowLeftRight className="h-3.5 w-3.5 text-violet-600" />
              <select
                aria-label="Switch demo student account"
                value={activeStudent?.rollNo ?? ''}
                onChange={(e) => switchStudentDemo(e.target.value)}
                className="max-w-[190px] bg-transparent font-medium text-violet-950 focus:outline-none"
              >
                {state.students.map((stu) => (
                  <option key={stu.rollNo} value={stu.rollNo}>
                    {stu.rollNo} — {stu.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Reset Demo Data */}
          <button
            type="button"
            onClick={resetDemoData}
            title="Restore pre-populated sample data"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 hover:text-slate-900"
          >
            <RotateCcw className="h-3.5 w-3.5 text-amber-600" />
            <span className="hidden sm:inline">Reset Demo Data</span>
          </button>

          {/* Logout */}
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
};

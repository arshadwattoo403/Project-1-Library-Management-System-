import React, { useState } from 'react';
import {
  BookMarked,
  CheckCircle2,
  GraduationCap,
  KeyRound,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { useLibrary } from '../context/useLibrary';
import { DEFAULT_DEMO_STUDENT_ROLL } from '../data/seedData';
import { PtutEmblem } from './PtutEmblem';

export const LoginScreen: React.FC = () => {
  const { state, loginAsRole, resetDemoData } = useLibrary();
  const [selectedTab, setSelectedTab] = useState<'librarian' | 'student'>('librarian');
  const [adminId, setAdminId] = useState('LIB-ADMIN-01');
  const [adminPin, setAdminPin] = useState('lms2026');
  const [studentRollInput, setStudentRollInput] = useState(DEFAULT_DEMO_STUDENT_ROLL);
  const [error, setError] = useState('');

  const handleManualLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (selectedTab === 'librarian') {
      if (!adminId.trim() || !adminPin.trim()) {
        setError('Please enter Librarian ID and Passcode, or use the one-click demo button.');
        return;
      }
      loginAsRole('librarian');
    } else {
      const normalized = studentRollInput.trim().toUpperCase();
      const found = state.students.find((s) => s.rollNo.toUpperCase() === normalized);
      if (!found) {
        setError(
          `Roll No "${studentRollInput}" not found. Try ${state.students
            .slice(0, 3)
            .map((s) => s.rollNo)
            .join(', ')} or click the Demo Student button.`,
        );
        return;
      }
      loginAsRole('student', found.rollNo);
    }
  };

  const totalCopies = state.books.reduce((sum, b) => sum + b.totalCopies, 0);
  const availableCopies = state.books.reduce((sum, b) => sum + b.availableCopies, 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/40 to-teal-50/40">
      {/* Top Academic Banner */}
      <div className="border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3.5">
            <PtutEmblem size="lg" />
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-indigo-700">
                Punjab Tianjin University of Technology, Lahore
              </p>
              <h1 className="text-lg font-extrabold tracking-tight text-slate-900 sm:text-xl">
                Department of Software Engineering Technology
              </h1>
              <p className="text-xs text-slate-600">
                Subject: <span className="font-semibold text-slate-800">Project 1 (Lab)</span> •
                Supervisor: <span className="font-semibold text-slate-800">Dr. Zaigham Mushtaq</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-800">
              PROJECT #101 • 5th Semester
            </span>
            <button
              type="button"
              onClick={resetDemoData}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
            >
              <RotateCcw className="h-3.5 w-3.5 text-amber-600" />
              Reset Demo Data
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:items-center lg:py-14">
        {/* Left Project Overview */}
        <section className="space-y-6 lg:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-white px-3.5 py-1 text-xs font-semibold text-indigo-800 shadow-xs">
            <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
            <span>Dual-Portal Web Application • Persistent LocalStorage Demo</span>
          </div>

          <div className="space-y-3">
            <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Library Management System
            </h2>
            <p className="max-w-2xl text-base leading-relaxed text-slate-600">
              A centralized digital library platform replacing manual registers with real-time book
              cataloging, member management, issue/return tracking, student reservation queues,
              automated overdue fine calculation (Rs. 20/day), and printable/CSV reports.
            </p>
          </div>

          {/* Live Dataset Snapshot (Distinct colors per metric) */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-blue-200 bg-white p-3.5 shadow-xs">
              <p className="text-xs font-semibold text-blue-700">Catalog Titles</p>
              <p className="mt-1 text-2xl font-bold text-slate-900">{state.books.length}</p>
              <p className="text-[11px] font-medium text-blue-600">{totalCopies} total copies</p>
            </div>
            <div className="rounded-xl border border-emerald-200 bg-white p-3.5 shadow-xs">
              <p className="text-xs font-semibold text-emerald-700">Available Now</p>
              <p className="mt-1 text-2xl font-bold text-emerald-700">{availableCopies}</p>
              <p className="text-[11px] text-slate-500">Ready for circulation</p>
            </div>
            <div className="rounded-xl border border-violet-200 bg-white p-3.5 shadow-xs">
              <p className="text-xs font-semibold text-violet-700">Students</p>
              <p className="mt-1 text-2xl font-bold text-violet-800">{state.students.length}</p>
              <p className="text-[11px] text-slate-500">Registered members</p>
            </div>
            <div className="rounded-xl border border-amber-200 bg-white p-3.5 shadow-xs">
              <p className="text-xs font-semibold text-amber-700">Requests</p>
              <p className="mt-1 text-2xl font-bold text-amber-600">
                {state.requests.filter((r) => r.status === 'pending').length}
              </p>
              <p className="text-[11px] text-slate-500">Awaiting review</p>
            </div>
          </div>

          {/* Quick One-Click Demo Buttons */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">
                Quick Evaluator Demo Access (One-Click)
              </h3>
              <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700">
                Zero setup required
              </span>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => loginAsRole('librarian')}
                className="group flex items-center justify-between rounded-xl bg-indigo-700 px-4 py-3.5 text-left text-white shadow-sm transition hover:bg-indigo-800"
              >
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-white/15 p-2">
                    <ShieldCheck className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-sm font-bold">Login as Librarian (Admin)</div>
                    <div className="text-xs text-indigo-100">
                      Full inventory, issue/return &amp; fines
                    </div>
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => loginAsRole('student', DEFAULT_DEMO_STUDENT_ROLL)}
                className="group flex items-center justify-between rounded-xl border-2 border-teal-600 bg-teal-50 px-4 py-3.5 text-left text-teal-950 transition hover:bg-teal-100"
              >
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-teal-600/15 p-2 text-teal-800">
                    <GraduationCap className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-sm font-bold">Login as Student (Member)</div>
                    <div className="text-xs text-teal-800">
                      Roll No: {DEFAULT_DEMO_STUDENT_ROLL} (Hamza Tariq)
                    </div>
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* Feature Checklist */}
          <div className="grid gap-2 text-xs text-slate-600 sm:grid-cols-2">
            {[
              { text: 'Real-time book availability & shelf tracking', color: 'text-blue-600' },
              { text: 'Student request queue with Librarian approval', color: 'text-amber-600' },
              { text: 'Automated Rs. 20/day overdue fine calculation', color: 'text-rose-600' },
              { text: 'Printable & CSV exportable library reports', color: 'text-teal-600' },
            ].map((item) => (
              <div key={item.text} className="flex items-center gap-2">
                <CheckCircle2 className={`h-4 w-4 shrink-0 ${item.color}`} />
                <span>{item.text}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Right Sign-In Card */}
        <section className="lg:col-span-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-md sm:p-7">
            <div className="mb-5 flex items-center gap-2.5">
              <div className="rounded-lg bg-indigo-50 p-2 text-indigo-700">
                <BookMarked className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">Portal Sign In</h3>
                <p className="text-xs text-slate-500">
                  Sign in with credentials or pick a role above
                </p>
              </div>
            </div>

            {/* Role Tabs */}
            <div className="mb-5 grid grid-cols-2 rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => {
                  setSelectedTab('librarian');
                  setError('');
                }}
                className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition ${
                  selectedTab === 'librarian'
                    ? 'bg-white text-indigo-800 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                Librarian Portal
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedTab('student');
                  setError('');
                }}
                className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition ${
                  selectedTab === 'student'
                    ? 'bg-white text-teal-800 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <GraduationCap className="h-3.5 w-3.5" />
                Student Portal
              </button>
            </div>

            <form onSubmit={handleManualLogin} className="space-y-4">
              {selectedTab === 'librarian' ? (
                <>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      Librarian Staff ID
                    </label>
                    <div className="relative">
                      <UserCheck className="absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
                      <input
                        type="text"
                        value={adminId}
                        onChange={(e) => setAdminId(e.target.value)}
                        className="w-full rounded-lg border border-slate-200 py-2 pr-3 pl-9 text-sm focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 focus:outline-none"
                        placeholder="LIB-ADMIN-01"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      Demo Passcode
                    </label>
                    <div className="relative">
                      <KeyRound className="absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
                      <input
                        type="password"
                        value={adminPin}
                        onChange={(e) => setAdminPin(e.target.value)}
                        className="w-full rounded-lg border border-slate-200 py-2 pr-3 pl-9 text-sm focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 focus:outline-none"
                        placeholder="••••••••"
                      />
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      Student Roll Number
                    </label>
                    <input
                      type="text"
                      value={studentRollInput}
                      onChange={(e) => setStudentRollInput(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm uppercase focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20 focus:outline-none"
                      placeholder="24-ST-072"
                    />
                  </div>
                  <div>
                    <p className="mb-1.5 text-[11px] font-medium text-slate-500">
                      Quick-fill sample student Roll Nos:
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {state.students.slice(0, 5).map((stu) => (
                        <button
                          key={stu.rollNo}
                          type="button"
                          onClick={() => {
                            setStudentRollInput(stu.rollNo);
                            setError('');
                          }}
                          className={`rounded-md border px-2 py-1 font-mono text-[11px] font-medium transition ${
                            studentRollInput.toUpperCase() === stu.rollNo
                              ? 'border-teal-600 bg-teal-50 text-teal-800'
                              : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          {stu.rollNo}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="w-full rounded-xl bg-slate-900 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                {selectedTab === 'librarian' ? 'Sign In to Librarian Portal' : 'Sign In as Student'}
              </button>
            </form>
          </div>
        </section>
      </main>
    </div>
  );
};

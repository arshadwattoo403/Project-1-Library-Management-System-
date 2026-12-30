import React, { useState } from 'react';
import { BookOpen, FileBarChart2, LayoutDashboard, Repeat, Users } from 'lucide-react';
import { useLibrary } from '../../context/useLibrary';
import { isIssueOverdue } from '../../utils/libraryHelpers';
import { BookManagement } from './BookManagement';
import { CirculationPanel } from './CirculationPanel';
import { LibrarianDashboard, LibrarianTab } from './LibrarianDashboard';
import { ReportsPanel } from './ReportsPanel';
import { StudentManagement } from './StudentManagement';

export const LibrarianPortal: React.FC = () => {
  const { state } = useLibrary();
  const [activeTab, setActiveTab] = useState<LibrarianTab>('overview');

  const pendingCount = state.requests.filter((r) => r.status === 'pending').length;
  const overdueCount = state.issues.filter((i) => isIssueOverdue(i)).length;

  const tabs: {
    id: LibrarianTab;
    label: string;
    icon: React.FC<{ className?: string }>;
    activeClasses: string;
    badge?: number;
  }[] = [
    {
      id: 'overview',
      label: 'Dashboard Overview',
      icon: LayoutDashboard,
      activeClasses: 'bg-white text-indigo-800 shadow-sm ring-2 ring-indigo-300',
    },
    {
      id: 'books',
      label: 'Book Management',
      icon: BookOpen,
      activeClasses: 'bg-white text-blue-800 shadow-sm ring-2 ring-blue-300',
    },
    {
      id: 'students',
      label: 'Students / Members',
      icon: Users,
      activeClasses: 'bg-white text-violet-800 shadow-sm ring-2 ring-violet-300',
    },
    {
      id: 'circulation',
      label: 'Issue, Return & Requests',
      icon: Repeat,
      activeClasses: 'bg-white text-amber-800 shadow-sm ring-2 ring-amber-300',
      badge: pendingCount + overdueCount,
    },
    {
      id: 'reports',
      label: 'Reports & Fines',
      icon: FileBarChart2,
      activeClasses: 'bg-white text-teal-800 shadow-sm ring-2 ring-teal-300',
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      {/* Portal Banner */}
      <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-900 to-blue-900 px-6 py-5 text-white shadow-sm">
        <div>
          <span className="inline-block rounded-full bg-indigo-400/20 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-indigo-100">
            Portal 1 • Librarian Admin Panel
          </span>
          <h2 className="mt-1.5 text-xl font-extrabold tracking-tight sm:text-2xl">
            Library Administration Portal
          </h2>
          <p className="text-xs text-slate-200">
            Manage catalog inventory, student memberships, book requests, circulation &amp; fine
            collection.
          </p>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex flex-wrap gap-1.5">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition ${
                  active ? tab.activeClasses : 'bg-white/10 text-slate-100 hover:bg-white/20'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
                {tab.badge !== undefined && tab.badge > 0 && (
                  <span
                    className={`rounded-full px-1.5 py-0.2 text-[10px] font-bold ${
                      active ? 'bg-amber-100 text-amber-800' : 'bg-amber-400 text-slate-900'
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Active Tab Content */}
      {activeTab === 'overview' && <LibrarianDashboard onNavigateTab={setActiveTab} />}
      {activeTab === 'books' && <BookManagement />}
      {activeTab === 'students' && <StudentManagement />}
      {activeTab === 'circulation' && <CirculationPanel />}
      {activeTab === 'reports' && <ReportsPanel />}
    </div>
  );
};

import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookCheck,
  BookOpen,
  Clock,
  Coins,
  Inbox,
  Layers,
} from 'lucide-react';
import { useLibrary } from '../../context/useLibrary';
import { ActivityType } from '../../types/library';
import {
  formatDateDisplay,
  formatPKR,
  formatTimestamp,
  getCategoryBarClass,
  getEffectiveFineAmount,
  getEffectiveFineStatus,
  getOverdueDays,
  getTodayISO,
  isIssueOverdue,
} from '../../utils/libraryHelpers';

export type LibrarianTab = 'overview' | 'books' | 'students' | 'circulation' | 'reports';

interface LibrarianDashboardProps {
  onNavigateTab: (tab: LibrarianTab) => void;
}

function getActivityDotColor(type: ActivityType): string {
  switch (type) {
    case 'book_issued':
    case 'request_approved':
      return 'bg-blue-600';
    case 'book_returned':
      return 'bg-emerald-600';
    case 'request_created':
      return 'bg-amber-500';
    case 'request_rejected':
      return 'bg-rose-500';
    case 'fine_paid':
      return 'bg-violet-600';
    case 'student_added':
      return 'bg-purple-600';
    default:
      return 'bg-indigo-600';
  }
}

export const LibrarianDashboard: React.FC<LibrarianDashboardProps> = ({ onNavigateTab }) => {
  const { state, approveBookRequest, rejectBookRequest } = useLibrary();
  const today = getTodayISO();

  const totalTitles = state.books.length;
  const totalCopies = state.books.reduce((sum, b) => sum + b.totalCopies, 0);
  const availableCopies = state.books.reduce((sum, b) => sum + b.availableCopies, 0);
  const activeIssues = state.issues.filter((i) => i.status === 'issued');
  const overdueIssues = activeIssues.filter((i) => isIssueOverdue(i, today));
  const pendingRequests = state.requests.filter((r) => r.status === 'pending');

  const totalUnpaidFines = state.issues.reduce((sum, issue) => {
    const status = getEffectiveFineStatus(issue, today);
    return status === 'unpaid' ? sum + getEffectiveFineAmount(issue, today) : sum;
  }, 0);

  const totalCollectedFines = state.issues.reduce((sum, issue) => {
    return issue.fineStatus === 'paid' ? sum + issue.fineAmount : sum;
  }, 0);

  const categoryStats = state.categories
    .map((cat) => {
      const catBooks = state.books.filter((b) => b.category === cat);
      const copies = catBooks.reduce((s, b) => s + b.totalCopies, 0);
      const available = catBooks.reduce((s, b) => s + b.availableCopies, 0);
      return { cat, titles: catBooks.length, copies, available };
    })
    .filter((c) => c.titles > 0);

  return (
    <div className="space-y-6">
      {/* Summary Cards (4 distinct accent colors) */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-indigo-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-indigo-700">
              Total Books
            </span>
            <div className="rounded-lg bg-indigo-50 p-2 text-indigo-700">
              <BookOpen className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">{totalCopies}</p>
          <p className="mt-1 text-xs text-slate-500">
            Across <span className="font-semibold text-indigo-700">{totalTitles}</span> unique
            titles
          </p>
        </div>

        <div className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
              Available Books
            </span>
            <div className="rounded-lg bg-emerald-50 p-2 text-emerald-700">
              <BookCheck className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2 text-3xl font-extrabold text-emerald-700">{availableCopies}</p>
          <p className="mt-1 text-xs text-slate-500">
            {totalCopies > 0 ? Math.round((availableCopies / totalCopies) * 100) : 0}% of total
            copies on shelves
          </p>
        </div>

        <div className="rounded-2xl border border-sky-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-sky-700">
              Issued Books
            </span>
            <div className="rounded-lg bg-sky-50 p-2 text-sky-700">
              <Clock className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2 text-3xl font-extrabold text-sky-700">{activeIssues.length}</p>
          <p className="mt-1 text-xs text-slate-500">
            <span className="font-semibold text-amber-700">{pendingRequests.length}</span> pending
            student requests
          </p>
        </div>

        <div className="rounded-2xl border border-rose-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-rose-700">
              Overdue &amp; Fines
            </span>
            <div className="rounded-lg bg-rose-50 p-2 text-rose-700">
              <Coins className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2 text-3xl font-extrabold text-rose-700">
            {formatPKR(totalUnpaidFines)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            <span className="font-semibold text-rose-700">{overdueIssues.length}</span> overdue •{' '}
            {formatPKR(totalCollectedFines)} collected
          </p>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Pending Requests + Overdue Books */}
        <div className="space-y-6 lg:col-span-7">
          {/* Pending Book Requests */}
          <div className="rounded-2xl border border-amber-200/80 bg-white p-5 shadow-xs">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Inbox className="h-4 w-4 text-amber-600" />
                <h3 className="text-sm font-bold text-slate-900">
                  Pending Student Book Requests ({pendingRequests.length})
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('circulation')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-700 hover:text-indigo-800"
              >
                Manage All <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {pendingRequests.length === 0 ? (
              <p className="rounded-xl bg-slate-50 p-4 text-center text-xs text-slate-500">
                No pending requests right now. Students can submit requests from the Student Portal.
              </p>
            ) : (
              <div className="space-y-2.5">
                {pendingRequests.slice(0, 4).map((req) => {
                  const book = state.books.find((b) => b.id === req.bookId);
                  const student = state.students.find((s) => s.rollNo === req.studentRollNo);
                  return (
                    <div
                      key={req.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-100 bg-amber-50/40 p-3"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-slate-900">
                          {book?.title ?? req.bookId}
                        </p>
                        <p className="text-xs text-slate-600">
                          Requested by{' '}
                          <span className="font-semibold text-violet-800">
                            {student?.name ?? req.studentRollNo}
                          </span>{' '}
                          (<span className="font-mono">{req.studentRollNo}</span>) •{' '}
                          {formatDateDisplay(req.requestDate)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => approveBookRequest(req.id)}
                          disabled={!book || book.availableCopies <= 0}
                          className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          Approve &amp; Issue
                        </button>
                        <button
                          type="button"
                          onClick={() => rejectBookRequest(req.id)}
                          className="rounded-lg border border-rose-200 bg-white px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-50"
                        >
                          Reject
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Overdue Loans Watchlist */}
          <div className="rounded-2xl border border-rose-200/80 bg-white p-5 shadow-xs">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-rose-600" />
                <h3 className="text-sm font-bold text-slate-900">
                  Overdue Books Alert ({overdueIssues.length})
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('circulation')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-700 hover:text-indigo-800"
              >
                Process Returns <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {overdueIssues.length === 0 ? (
              <p className="rounded-xl bg-emerald-50/70 p-4 text-center text-xs font-medium text-emerald-800">
                All active issued books are within their due dates.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-100 text-slate-500">
                      <th className="pb-2 font-semibold">Student</th>
                      <th className="pb-2 font-semibold">Book</th>
                      <th className="pb-2 font-semibold">Due Date</th>
                      <th className="pb-2 font-semibold text-right">Live Fine</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {overdueIssues.map((issue) => {
                      const book = state.books.find((b) => b.id === issue.bookId);
                      const student = state.students.find((s) => s.rollNo === issue.studentRollNo);
                      const lateDays = getOverdueDays(issue.dueDate, today);
                      const fine = getEffectiveFineAmount(issue, today);
                      return (
                        <tr key={issue.id}>
                          <td className="py-2.5 pr-2">
                            <div className="font-semibold text-slate-900">
                              {student?.name ?? issue.studentRollNo}
                            </div>
                            <div className="font-mono text-[11px] text-violet-700">
                              {issue.studentRollNo}
                            </div>
                          </td>
                          <td className="py-2.5 pr-2 font-medium text-slate-800">
                            {book?.title ?? issue.bookId}
                          </td>
                          <td className="py-2.5 pr-2">
                            <span className="font-semibold text-rose-700">
                              {formatDateDisplay(issue.dueDate)}
                            </span>
                            <div className="text-[11px] text-rose-600">{lateDays} days late</div>
                          </td>
                          <td className="py-2.5 text-right font-bold text-rose-700">
                            {formatPKR(fine)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Category Breakdown & Activity Feed */}
        <div className="space-y-6 lg:col-span-5">
          {/* Category Stock */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="mb-4 flex items-center gap-2">
              <Layers className="h-4 w-4 text-blue-600" />
              <h3 className="text-sm font-bold text-slate-900">Catalog Stock by Category</h3>
            </div>
            <div className="space-y-3">
              {categoryStats.map((item) => {
                const pct = item.copies > 0 ? Math.round((item.available / item.copies) * 100) : 0;
                return (
                  <div key={item.cat} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-700">{item.cat}</span>
                      <span className="font-mono text-slate-500">
                        {item.available}/{item.copies} avail.
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full transition-all ${getCategoryBarClass(item.cat)}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Recent Activity Feed */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <h3 className="mb-4 text-sm font-bold text-slate-900">Recent Library Activity</h3>
            <div className="space-y-3">
              {state.activities.slice(0, 7).map((act) => (
                <div key={act.id} className="flex items-start gap-2.5 text-xs">
                  <span
                    className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${getActivityDotColor(act.type)}`}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-slate-700 leading-relaxed">{act.message}</p>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      {formatTimestamp(act.timestamp)} • {act.actor}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

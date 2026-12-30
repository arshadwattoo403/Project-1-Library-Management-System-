import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  BookPlus,
  Check,
  CheckCircle2,
  CornerDownLeft,
  Search,
  X,
} from 'lucide-react';
import { useLibrary } from '../../context/useLibrary';
import { BookIssue } from '../../types/library';
import {
  addDaysISO,
  calculateFinePKR,
  FINE_PER_DAY_PKR,
  formatDateDisplay,
  formatPKR,
  getEffectiveFineAmount,
  getEffectiveFineStatus,
  getOverdueDays,
  getTodayISO,
  isIssueOverdue,
} from '../../utils/libraryHelpers';

type LoanFilter = 'all' | 'issued' | 'overdue' | 'returned' | 'unpaid_fines';

export const CirculationPanel: React.FC = () => {
  const {
    state,
    issueBook,
    returnBook,
    markFinePaid,
    approveBookRequest,
    rejectBookRequest,
  } = useLibrary();

  const today = getTodayISO();

  const [issueModalOpen, setIssueModalOpen] = useState(false);
  const [selectedBookId, setSelectedBookId] = useState('');
  const [selectedStudentRoll, setSelectedStudentRoll] = useState('');
  const [issueDate, setIssueDate] = useState(today);
  const [dueDate, setDueDate] = useState(addDaysISO(today, 14));
  const [issueError, setIssueError] = useState('');

  const [returningIssue, setReturningIssue] = useState<BookIssue | null>(null);
  const [returnDate, setReturnDate] = useState(today);
  const [markPaidOnReturn, setMarkPaidOnReturn] = useState(false);

  const [loanFilter, setLoanFilter] = useState<LoanFilter>('all');
  const [loanSearch, setLoanSearch] = useState('');
  const [showAllRequests, setShowAllRequests] = useState(false);

  const availableBooks = useMemo(
    () => state.books.filter((b) => b.availableCopies > 0),
    [state.books],
  );

  const displayedRequests = useMemo(() => {
    return showAllRequests
      ? state.requests
      : state.requests.filter((r) => r.status === 'pending');
  }, [state.requests, showAllRequests]);

  const filteredIssues = useMemo(() => {
    const q = loanSearch.trim().toLowerCase();
    return state.issues.filter((issue) => {
      const book = state.books.find((b) => b.id === issue.bookId);
      const student = state.students.find((s) => s.rollNo === issue.studentRollNo);
      const overdue = isIssueOverdue(issue, today);
      const fineStatus = getEffectiveFineStatus(issue, today);

      const matchesFilter =
        loanFilter === 'all'
          ? true
          : loanFilter === 'issued'
            ? issue.status === 'issued'
            : loanFilter === 'overdue'
              ? overdue
              : loanFilter === 'returned'
                ? issue.status === 'returned'
                : fineStatus === 'unpaid';

      const matchesQuery =
        !q ||
        issue.id.toLowerCase().includes(q) ||
        issue.bookId.toLowerCase().includes(q) ||
        issue.studentRollNo.toLowerCase().includes(q) ||
        (book?.title.toLowerCase().includes(q) ?? false) ||
        (student?.name.toLowerCase().includes(q) ?? false);

      return matchesFilter && matchesQuery;
    });
  }, [state.issues, state.books, state.students, loanFilter, loanSearch, today]);

  const openIssueModal = () => {
    setSelectedBookId(availableBooks[0]?.id ?? '');
    setSelectedStudentRoll(state.students[0]?.rollNo ?? '');
    setIssueDate(today);
    setDueDate(addDaysISO(today, 14));
    setIssueError('');
    setIssueModalOpen(true);
  };

  const handleIssueSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIssueError('');
    const res = issueBook(selectedBookId, selectedStudentRoll, issueDate, dueDate);
    if (!res.ok) {
      setIssueError(res.message);
      return;
    }
    setIssueModalOpen(false);
  };

  const openReturnModal = (issue: BookIssue) => {
    setReturningIssue(issue);
    setReturnDate(today);
    setMarkPaidOnReturn(false);
  };

  const handleConfirmReturn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!returningIssue) return;
    returnBook(returningIssue.id, returnDate, markPaidOnReturn);
    setReturningIssue(null);
  };

  const previewLateDays = returningIssue ? getOverdueDays(returningIssue.dueDate, returnDate) : 0;
  const previewFine = returningIssue ? calculateFinePKR(returningIssue.dueDate, returnDate) : 0;

  return (
    <div className="space-y-6">
      {/* Section 1: Student Book Requests Queue */}
      <section className="rounded-2xl border border-amber-200/80 bg-white p-5 shadow-xs">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Student Book Requests Queue
            </h3>
            <p className="text-xs text-slate-500">
              Approve requests to automatically issue copies and decrement availability.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowAllRequests((v) => !v)}
              className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-100"
            >
              {showAllRequests ? 'Show Pending Only' : 'Show Request History'}
            </button>
            <button
              type="button"
              onClick={openIssueModal}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-700 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-indigo-800"
            >
              <BookPlus className="h-4 w-4" />
              Issue Book Directly
            </button>
          </div>
        </div>

        {displayedRequests.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-6 text-center text-xs text-slate-500">
            No {showAllRequests ? '' : 'pending '}book requests at the moment.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 text-slate-500">
                <tr>
                  <th className="pb-2.5 font-semibold">Req ID</th>
                  <th className="pb-2.5 font-semibold">Student</th>
                  <th className="pb-2.5 font-semibold">Requested Book</th>
                  <th className="pb-2.5 font-semibold">Date &amp; Note</th>
                  <th className="pb-2.5 font-semibold">Status</th>
                  <th className="pb-2.5 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {displayedRequests.map((req) => {
                  const book = state.books.find((b) => b.id === req.bookId);
                  const student = state.students.find((s) => s.rollNo === req.studentRollNo);
                  return (
                    <tr key={req.id}>
                      <td className="py-3 pr-3 font-mono font-semibold text-amber-800">
                        {req.id}
                      </td>
                      <td className="py-3 pr-3">
                        <div className="font-semibold text-slate-900">
                          {student?.name ?? req.studentRollNo}
                        </div>
                        <span className="inline-block rounded bg-violet-50 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-violet-800">
                          {req.studentRollNo}
                        </span>
                      </td>
                      <td className="py-3 pr-3">
                        <div className="font-semibold text-slate-900">
                          {book?.title ?? req.bookId}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {book
                            ? `${book.availableCopies}/${book.totalCopies} available • ${book.shelfLocation}`
                            : 'Book removed'}
                        </div>
                      </td>
                      <td className="py-3 pr-3 max-w-xs">
                        <div className="text-slate-700">{formatDateDisplay(req.requestDate)}</div>
                        {req.note && <div className="text-[11px] text-slate-500">{req.note}</div>}
                      </td>
                      <td className="py-3 pr-3">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-bold capitalize ${
                            req.status === 'pending'
                              ? 'bg-amber-100 text-amber-800'
                              : req.status === 'approved'
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-rose-100 text-rose-700'
                          }`}
                        >
                          {req.status}
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        {req.status === 'pending' ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => approveBookRequest(req.id)}
                              disabled={!book || book.availableCopies <= 0}
                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-emerald-700 disabled:opacity-40"
                            >
                              <Check className="h-3.5 w-3.5" />
                              Approve
                            </button>
                            <button
                              type="button"
                              onClick={() => rejectBookRequest(req.id)}
                              className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-[11px] font-semibold text-rose-700 hover:bg-rose-100"
                            >
                              <X className="h-3.5 w-3.5" />
                              Reject
                            </button>
                          </div>
                        ) : (
                          <span className="text-[11px] text-slate-400">
                            {formatDateDisplay(req.reviewedDate)}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Section 2: Issued Books, Returns & Automated Fine Management */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Book Circulation &amp; Overdue Fines (Rs. {FINE_PER_DAY_PKR}/day)
            </h3>
            <p className="text-xs text-slate-500">
              Process book returns with automatic late-fee calculation and track paid/unpaid fines.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="absolute top-2.5 left-3 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={loanSearch}
                onChange={(e) => setLoanSearch(e.target.value)}
                placeholder="Search issue, book, roll no..."
                className="w-56 rounded-xl border border-slate-200 py-1.5 pr-3 pl-8 text-xs focus:border-indigo-600 focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap rounded-xl border border-slate-200 bg-slate-50 p-0.5 text-xs">
              {(
                [
                  ['all', 'All', 'bg-white text-slate-900 shadow-xs'],
                  ['issued', 'Issued', 'bg-sky-600 text-white shadow-xs'],
                  ['overdue', 'Overdue', 'bg-rose-600 text-white shadow-xs'],
                  ['returned', 'Returned', 'bg-emerald-600 text-white shadow-xs'],
                  ['unpaid_fines', 'Unpaid Fines', 'bg-amber-600 text-white shadow-xs'],
                ] as [LoanFilter, string, string][]
              ).map(([key, label, activeStyle]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setLoanFilter(key)}
                  className={`rounded-lg px-2.5 py-1 font-semibold transition ${
                    loanFilter === key ? activeStyle : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-500">
              <tr>
                <th className="px-3 py-3 font-semibold">Issue ID</th>
                <th className="px-3 py-3 font-semibold">Book</th>
                <th className="px-3 py-3 font-semibold">Student</th>
                <th className="px-3 py-3 font-semibold">Issued / Due</th>
                <th className="px-3 py-3 font-semibold">Status</th>
                <th className="px-3 py-3 font-semibold">Fine (Rs. 20/day)</th>
                <th className="px-3 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredIssues.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-3 py-8 text-center text-slate-500">
                    No circulation records match the selected filter.
                  </td>
                </tr>
              ) : (
                filteredIssues.map((issue) => {
                  const book = state.books.find((b) => b.id === issue.bookId);
                  const student = state.students.find((s) => s.rollNo === issue.studentRollNo);
                  const overdue = isIssueOverdue(issue, today);
                  const lateDays =
                    issue.status === 'returned' && issue.returnDate
                      ? getOverdueDays(issue.dueDate, issue.returnDate)
                      : getOverdueDays(issue.dueDate, today);
                  const fineAmount = getEffectiveFineAmount(issue, today);
                  const fineStatus = getEffectiveFineStatus(issue, today);

                  return (
                    <tr key={issue.id} className="hover:bg-slate-50/60">
                      <td className="px-3 py-3 font-mono font-semibold text-indigo-700">
                        {issue.id}
                      </td>
                      <td className="px-3 py-3">
                        <div className="font-semibold text-slate-900">
                          {book?.title ?? issue.bookId}
                        </div>
                        <span className="inline-block rounded bg-blue-50 px-1.5 py-0.5 font-mono text-[11px] font-medium text-blue-700">
                          {issue.bookId} • {book?.shelfLocation}
                        </span>
                      </td>
                      <td className="px-3 py-3">
                        <div className="font-semibold text-slate-900">
                          {student?.name ?? issue.studentRollNo}
                        </div>
                        <span className="inline-block rounded bg-violet-50 px-1.5 py-0.5 font-mono text-[11px] font-medium text-violet-700">
                          {issue.studentRollNo}
                        </span>
                      </td>
                      <td className="px-3 py-3">
                        <div>Out: {formatDateDisplay(issue.issueDate)}</div>
                        <div className={overdue ? 'font-semibold text-rose-700' : 'text-slate-600'}>
                          Due: {formatDateDisplay(issue.dueDate)}
                        </div>
                        {issue.returnDate && (
                          <div className="text-emerald-700">
                            Ret: {formatDateDisplay(issue.returnDate)}
                          </div>
                        )}
                      </td>
                      <td className="px-3 py-3">
                        {issue.status === 'returned' ? (
                          <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-0.5 font-semibold text-emerald-700 ring-1 ring-emerald-200">
                            Returned
                          </span>
                        ) : overdue ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 font-bold text-rose-700">
                            <AlertCircle className="h-3 w-3" />
                            Overdue ({lateDays}d)
                          </span>
                        ) : (
                          <span className="inline-flex rounded-full bg-sky-100 px-2.5 py-0.5 font-semibold text-sky-800">
                            Issued
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-3">
                        {fineAmount > 0 ? (
                          <div>
                            <span className="font-mono font-bold text-slate-900">
                              {formatPKR(fineAmount)}
                            </span>
                            <div>
                              <span
                                className={`inline-flex rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${
                                  fineStatus === 'paid'
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : 'bg-rose-100 text-rose-700'
                                }`}
                              >
                                {fineStatus === 'paid' ? 'Paid' : 'Unpaid'}
                              </span>
                              {issue.status === 'issued' && (
                                <span className="ml-1 text-[10px] text-amber-700">
                                  (Accruing)
                                </span>
                              )}
                            </div>
                          </div>
                        ) : (
                          <span className="text-slate-400">Rs. 0</span>
                        )}
                      </td>
                      <td className="px-3 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {issue.status === 'issued' && (
                            <button
                              type="button"
                              onClick={() => openReturnModal(issue)}
                              className="inline-flex items-center gap-1 rounded-lg bg-indigo-700 px-2.5 py-1.5 text-[11px] font-semibold text-white transition hover:bg-indigo-800"
                            >
                              <CornerDownLeft className="h-3.5 w-3.5" />
                              Return Book
                            </button>
                          )}
                          {issue.status === 'returned' && fineStatus === 'unpaid' && (
                            <button
                              type="button"
                              onClick={() => markFinePaid(issue.id)}
                              className="inline-flex items-center gap-1 rounded-lg bg-teal-700 px-2.5 py-1.5 text-[11px] font-semibold text-white transition hover:bg-teal-800"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Mark Fine Paid
                            </button>
                          )}
                          {issue.status === 'returned' && fineStatus !== 'unpaid' && (
                            <span className="text-[11px] text-slate-400">Settled</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Issue Book Modal */}
      {issueModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">Issue Book to Student</h3>
              <button
                type="button"
                onClick={() => setIssueModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleIssueSubmit} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Select Available Book *
                </label>
                <select
                  required
                  value={selectedBookId}
                  onChange={(e) => setSelectedBookId(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                >
                  {availableBooks.length === 0 ? (
                    <option value="">No copies currently available</option>
                  ) : (
                    availableBooks.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.id} — {b.title} ({b.availableCopies} avail.)
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Select Student Member *
                </label>
                <select
                  required
                  value={selectedStudentRoll}
                  onChange={(e) => setSelectedStudentRoll(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                >
                  {state.students.map((s) => (
                    <option key={s.rollNo} value={s.rollNo}>
                      {s.rollNo} — {s.name} ({s.semester})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Issue Date
                  </label>
                  <input
                    type="date"
                    required
                    value={issueDate}
                    onChange={(e) => setIssueDate(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Due Date
                  </label>
                  <input
                    type="date"
                    required
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              {issueError && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                  {issueError}
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIssueModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={availableBooks.length === 0}
                  className="rounded-xl bg-indigo-700 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-800 disabled:opacity-40"
                >
                  Confirm Issue
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Return Book Modal */}
      {returningIssue && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">
                Process Book Return ({returningIssue.id})
              </h3>
              <button
                type="button"
                onClick={() => setReturningIssue(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleConfirmReturn} className="space-y-4">
              <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-700">
                <p className="font-bold text-slate-900">
                  {state.books.find((b) => b.id === returningIssue.bookId)?.title}
                </p>
                <p className="mt-1">
                  Student: <span className="font-mono">{returningIssue.studentRollNo}</span> • Due
                  Date:{' '}
                  <span className="font-semibold">{formatDateDisplay(returningIssue.dueDate)}</span>
                </p>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Return Date (Automated Fine Calculation)
                </label>
                <input
                  type="date"
                  required
                  value={returnDate}
                  onChange={(e) => setReturnDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>

              <div
                className={`rounded-xl border p-3.5 text-xs ${
                  previewFine > 0
                    ? 'border-rose-200 bg-rose-50 text-rose-900'
                    : 'border-emerald-200 bg-emerald-50 text-emerald-900'
                }`}
              >
                <div className="flex items-center justify-between font-bold">
                  <span>Calculated Overdue Fine</span>
                  <span className="font-mono text-sm">{formatPKR(previewFine)}</span>
                </div>
                <p className="mt-1">
                  {previewFine > 0
                    ? `${previewLateDays} day(s) late × Rs. ${FINE_PER_DAY_PKR}/day.`
                    : 'Returned on or before due date — no fine applies.'}
                </p>
              </div>

              {previewFine > 0 && (
                <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={markPaidOnReturn}
                    onChange={(e) => setMarkPaidOnReturn(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-teal-700"
                  />
                  Collect &amp; mark fine ({formatPKR(previewFine)}) as PAID immediately
                </label>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setReturningIssue(null)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-indigo-700 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-800"
                >
                  Complete Return
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

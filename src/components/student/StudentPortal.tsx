import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookMarked,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  Coins,
  MapPin,
  Search,
  Send,
  XCircle,
} from 'lucide-react';
import { useLibrary } from '../../context/useLibrary';
import {
  formatDateDisplay,
  formatPKR,
  getCategoryBadgeClasses,
  getEffectiveFineAmount,
  getEffectiveFineStatus,
  getOverdueDays,
  getTodayISO,
  isIssueOverdue,
} from '../../utils/libraryHelpers';

type StudentTab = 'catalog' | 'my-books';

export const StudentPortal: React.FC = () => {
  const { state, session, createBookRequest, cancelBookRequest, notify } = useLibrary();
  const [activeTab, setActiveTab] = useState<StudentTab>('catalog');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const today = getTodayISO();

  const student =
    state.students.find((s) => s.rollNo === session?.studentRollNo) ?? state.students[0];

  const myIssues = useMemo(
    () => state.issues.filter((i) => i.studentRollNo === student?.rollNo),
    [state.issues, student?.rollNo],
  );
  const myActiveIssues = myIssues.filter((i) => i.status === 'issued');
  const myReturnedIssues = myIssues.filter((i) => i.status === 'returned');
  const myRequests = useMemo(
    () => state.requests.filter((r) => r.studentRollNo === student?.rollNo),
    [state.requests, student?.rollNo],
  );

  const pendingRequestsCount = myRequests.filter((r) => r.status === 'pending').length;

  const myPendingFines = myIssues.reduce((sum, issue) => {
    return getEffectiveFineStatus(issue, today) === 'unpaid'
      ? sum + getEffectiveFineAmount(issue, today)
      : sum;
  }, 0);

  const filteredBooks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return state.books.filter((book) => {
      const catOk = selectedCategory === 'All' || book.category === selectedCategory;
      const queryOk =
        !q ||
        book.id.toLowerCase().includes(q) ||
        book.isbn.toLowerCase().includes(q) ||
        book.title.toLowerCase().includes(q) ||
        book.author.toLowerCase().includes(q) ||
        book.shelfLocation.toLowerCase().includes(q);
      return catOk && queryOk;
    });
  }, [state.books, searchQuery, selectedCategory]);

  const handleRequestBook = (bookId: string) => {
    if (!student) return;
    const res = createBookRequest(bookId, student.rollNo);
    if (!res.ok) {
      notify('error', res.message);
    }
  };

  if (!student) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 text-center text-sm text-slate-600">
        No student records available. Click &ldquo;Reset Demo Data&rdquo; in the top bar.
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      {/* Student Hero Banner */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-gradient-to-r from-slate-900 via-blue-900 to-teal-800 px-6 py-5 text-white shadow-sm">
        <div>
          <span className="inline-block rounded-full bg-teal-400/20 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-teal-100">
            Portal 2 • Student / Member Portal
          </span>
          <h2 className="mt-1.5 text-xl font-extrabold tracking-tight sm:text-2xl">
            Welcome, {student.name}{' '}
            <span className="font-mono text-base font-semibold text-cyan-200">
              ({student.rollNo})
            </span>
          </h2>
          <p className="text-xs text-slate-200">
            {student.department} • {student.semester} • {student.email}
          </p>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('catalog')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition ${
              activeTab === 'catalog'
                ? 'bg-white text-blue-900 shadow-sm ring-2 ring-blue-300'
                : 'bg-white/10 text-slate-100 hover:bg-white/20'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            Browse &amp; Search Catalog
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('my-books')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition ${
              activeTab === 'my-books'
                ? 'bg-white text-teal-900 shadow-sm ring-2 ring-teal-300'
                : 'bg-white/10 text-slate-100 hover:bg-white/20'
            }`}
          >
            <BookMarked className="h-3.5 w-3.5" />
            My Issued Books &amp; Fines
            {(myActiveIssues.length > 0 || myPendingFines > 0) && (
              <span
                className={`rounded-full px-1.5 py-0.2 text-[10px] font-bold ${
                  myPendingFines > 0
                    ? 'bg-rose-500 text-white'
                    : activeTab === 'my-books'
                      ? 'bg-teal-100 text-teal-800'
                      : 'bg-cyan-300 text-slate-900'
                }`}
              >
                {myActiveIssues.length}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Personal Summary Strip (4 distinct accent colors) */}
      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-sky-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-sky-700">
            <span>Currently Issued</span>
            <BookMarked className="h-4 w-4 text-sky-600" />
          </div>
          <p className="mt-1.5 text-2xl font-extrabold text-slate-900">{myActiveIssues.length}</p>
          <p className="text-[11px] text-slate-500">
            {myActiveIssues.filter((i) => isIssueOverdue(i, today)).length} overdue
          </p>
        </div>

        <div className="rounded-2xl border border-amber-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-amber-700">
            <span>Pending Requests</span>
            <CalendarClock className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-1.5 text-2xl font-extrabold text-amber-700">{pendingRequestsCount}</p>
          <p className="text-[11px] text-slate-500">Awaiting Librarian approval</p>
        </div>

        <div
          className={`rounded-2xl border bg-white p-4 shadow-xs ${
            myPendingFines > 0 ? 'border-rose-200' : 'border-emerald-200'
          }`}
        >
          <div
            className={`flex items-center justify-between text-xs font-semibold ${
              myPendingFines > 0 ? 'text-rose-700' : 'text-emerald-700'
            }`}
          >
            <span>Pending Fines</span>
            <Coins
              className={`h-4 w-4 ${myPendingFines > 0 ? 'text-rose-600' : 'text-emerald-600'}`}
            />
          </div>
          <p
            className={`mt-1.5 text-2xl font-extrabold ${
              myPendingFines > 0 ? 'text-rose-700' : 'text-emerald-700'
            }`}
          >
            {formatPKR(myPendingFines)}
          </p>
          <p className="text-[11px] text-slate-500">Late fee rate: Rs. 20/day</p>
        </div>

        <div className="rounded-2xl border border-violet-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-violet-700">
            <span>Books Returned</span>
            <CheckCircle2 className="h-4 w-4 text-violet-600" />
          </div>
          <p className="mt-1.5 text-2xl font-extrabold text-violet-900">
            {myReturnedIssues.length}
          </p>
          <p className="text-[11px] text-slate-500">Completed circulation history</p>
        </div>
      </div>

      {/* TAB 1: Browse & Search Catalog */}
      {activeTab === 'catalog' && (
        <div className="space-y-5">
          {/* Search & Category Filter */}
          <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-blue-200/80 bg-white p-4 shadow-xs">
            <div className="relative min-w-[240px] flex-1">
              <Search className="absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search books by title, author, ISBN, ID, or shelf location..."
                className="w-full rounded-xl border border-slate-200 py-2 pr-3 pl-9 text-sm focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 focus:outline-none"
              />
            </div>

            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-blue-600 focus:outline-none"
            >
              <option value="All">All Categories</option>
              {state.categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Book Grid */}
          {filteredBooks.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
              No books match your search query.
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredBooks.map((book) => {
                const alreadyIssued = myActiveIssues.some((i) => i.bookId === book.id);
                const pendingReq = myRequests.find(
                  (r) => r.bookId === book.id && r.status === 'pending',
                );
                const available = book.availableCopies > 0;

                return (
                  <article
                    key={book.id}
                    className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-indigo-300 hover:shadow-sm"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <span className="rounded-md bg-blue-50 px-2 py-0.5 font-mono text-[11px] font-bold text-blue-800 ring-1 ring-blue-200">
                          {book.id}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            available
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-rose-100 text-rose-700'
                          }`}
                        >
                          {available
                            ? `${book.availableCopies} of ${book.totalCopies} Available`
                            : 'Out of Stock'}
                        </span>
                      </div>

                      <h3 className="mt-3 text-base font-bold leading-snug text-slate-900">
                        {book.title}
                      </h3>
                      <p className="mt-1 text-xs font-medium text-slate-600">by {book.author}</p>

                      <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px]">
                        <span
                          className={`rounded-full px-2.5 py-0.5 font-medium ${getCategoryBadgeClasses(book.category)}`}
                        >
                          {book.category}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 font-mono text-slate-700">
                          <MapPin className="h-3 w-3 text-indigo-600" />
                          {book.shelfLocation}
                        </span>
                      </div>
                      <p className="mt-2 font-mono text-[11px] text-slate-400">
                        ISBN: {book.isbn}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-100">
                      {alreadyIssued ? (
                        <div className="rounded-xl bg-sky-50 py-2 text-center text-xs font-semibold text-sky-800 ring-1 ring-sky-200">
                          Currently Issued to You
                        </div>
                      ) : pendingReq ? (
                        <div className="flex items-center justify-between gap-2 rounded-xl bg-amber-50 px-3 py-2 text-xs ring-1 ring-amber-200">
                          <span className="font-semibold text-amber-800">
                            Requested ({pendingReq.id})
                          </span>
                          <button
                            type="button"
                            onClick={() => cancelBookRequest(pendingReq.id)}
                            className="font-semibold text-rose-700 hover:underline"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          disabled={!available}
                          onClick={() => handleRequestBook(book.id)}
                          className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-indigo-700 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-indigo-800 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
                        >
                          <Send className="h-3.5 w-3.5" />
                          {available ? 'Request / Reserve Book' : 'Currently Unavailable'}
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: My Issued Books, Requests & Fines */}
      {activeTab === 'my-books' && (
        <div className="space-y-6">
          {/* Currently Issued Books */}
          <section className="rounded-2xl border border-sky-200/80 bg-white p-5 shadow-xs">
            <h3 className="mb-4 text-base font-bold text-slate-900">
              Currently Issued Books ({myActiveIssues.length})
            </h3>

            {myActiveIssues.length === 0 ? (
              <p className="rounded-xl bg-slate-50 p-6 text-center text-xs text-slate-500">
                You have no books currently issued. Browse the catalog to reserve a book!
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-200 text-slate-500">
                    <tr>
                      <th className="pb-2.5 font-semibold">Issue ID</th>
                      <th className="pb-2.5 font-semibold">Book &amp; Shelf</th>
                      <th className="pb-2.5 font-semibold">Issue Date</th>
                      <th className="pb-2.5 font-semibold">Due Date</th>
                      <th className="pb-2.5 font-semibold">Status</th>
                      <th className="pb-2.5 font-semibold text-right">Accrued Fine</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {myActiveIssues.map((issue) => {
                      const book = state.books.find((b) => b.id === issue.bookId);
                      const overdue = isIssueOverdue(issue, today);
                      const lateDays = getOverdueDays(issue.dueDate, today);
                      const fine = getEffectiveFineAmount(issue, today);
                      return (
                        <tr key={issue.id}>
                          <td className="py-3 pr-3 font-mono font-semibold text-indigo-700">
                            {issue.id}
                          </td>
                          <td className="py-3 pr-3">
                            <div className="font-semibold text-slate-900">
                              {book?.title ?? issue.bookId}
                            </div>
                            <div className="text-[11px] text-slate-500">
                              {book?.author} • {book?.shelfLocation}
                            </div>
                          </td>
                          <td className="py-3 pr-3">{formatDateDisplay(issue.issueDate)}</td>
                          <td className="py-3 pr-3 font-semibold">
                            <span className={overdue ? 'text-rose-700' : 'text-slate-800'}>
                              {formatDateDisplay(issue.dueDate)}
                            </span>
                          </td>
                          <td className="py-3 pr-3">
                            {overdue ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 font-bold text-rose-700">
                                <AlertTriangle className="h-3 w-3" />
                                Overdue ({lateDays}d late)
                              </span>
                            ) : (
                              <span className="inline-flex rounded-full bg-sky-100 px-2.5 py-0.5 font-semibold text-sky-800">
                                Active (On Time)
                              </span>
                            )}
                          </td>
                          <td className="py-3 text-right font-mono font-bold">
                            {fine > 0 ? (
                              <span className="text-rose-700">{formatPKR(fine)}</span>
                            ) : (
                              <span className="text-slate-400">Rs. 0</span>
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

          {/* My Book Requests */}
          <section className="rounded-2xl border border-amber-200/80 bg-white p-5 shadow-xs">
            <h3 className="mb-4 text-base font-bold text-slate-900">
              My Book Requests ({myRequests.length})
            </h3>
            {myRequests.length === 0 ? (
              <p className="rounded-xl bg-slate-50 p-5 text-center text-xs text-slate-500">
                No book requests submitted yet.
              </p>
            ) : (
              <div className="space-y-2.5">
                {myRequests.map((req) => {
                  const book = state.books.find((b) => b.id === req.bookId);
                  return (
                    <div
                      key={req.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3 text-xs"
                    >
                      <div>
                        <div className="font-semibold text-slate-900">
                          {book?.title ?? req.bookId}{' '}
                          <span className="font-mono text-[11px] text-indigo-700">({req.id})</span>
                        </div>
                        <div className="text-[11px] text-slate-500">
                          Requested on {formatDateDisplay(req.requestDate)}
                          {req.note ? ` • ${req.note}` : ''}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold capitalize ${
                            req.status === 'pending'
                              ? 'bg-amber-100 text-amber-800'
                              : req.status === 'approved'
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-rose-100 text-rose-700'
                          }`}
                        >
                          {req.status}
                        </span>
                        {req.status === 'pending' && (
                          <button
                            type="button"
                            onClick={() => cancelBookRequest(req.id)}
                            className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-rose-700 hover:bg-rose-50"
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            Cancel
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Return & Fine History */}
          <section className="rounded-2xl border border-violet-200/80 bg-white p-5 shadow-xs">
            <h3 className="mb-4 text-base font-bold text-slate-900">
              Return History &amp; Fine Ledger ({myReturnedIssues.length})
            </h3>
            {myReturnedIssues.length === 0 ? (
              <p className="rounded-xl bg-slate-50 p-5 text-center text-xs text-slate-500">
                No returned books in your history yet.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-200 text-slate-500">
                    <tr>
                      <th className="pb-2.5 font-semibold">Issue ID</th>
                      <th className="pb-2.5 font-semibold">Book</th>
                      <th className="pb-2.5 font-semibold">Due Date</th>
                      <th className="pb-2.5 font-semibold">Returned On</th>
                      <th className="pb-2.5 font-semibold text-right">Fine Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {myReturnedIssues.map((issue) => {
                      const book = state.books.find((b) => b.id === issue.bookId);
                      return (
                        <tr key={issue.id}>
                          <td className="py-3 pr-3 font-mono font-semibold text-indigo-700">
                            {issue.id}
                          </td>
                          <td className="py-3 pr-3 font-medium text-slate-900">
                            {book?.title ?? issue.bookId}
                          </td>
                          <td className="py-3 pr-3">{formatDateDisplay(issue.dueDate)}</td>
                          <td className="py-3 pr-3">{formatDateDisplay(issue.returnDate)}</td>
                          <td className="py-3 text-right">
                            {issue.fineAmount > 0 ? (
                              <span
                                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                                  issue.fineStatus === 'paid'
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : 'bg-rose-100 text-rose-700'
                                }`}
                              >
                                {formatPKR(issue.fineAmount)} •{' '}
                                {issue.fineStatus === 'paid' ? 'Paid' : 'Unpaid (Pay at Desk)'}
                              </span>
                            ) : (
                              <span className="font-medium text-emerald-700">Returned On Time</span>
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
        </div>
      )}
    </div>
  );
};

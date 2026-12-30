import React, { useMemo, useState } from 'react';
import { Download, Printer, Search } from 'lucide-react';
import { useLibrary } from '../../context/useLibrary';
import {
  downloadCSV,
  formatDateDisplay,
  formatPKR,
  getCategoryBadgeClasses,
  getEffectiveFineAmount,
  getEffectiveFineStatus,
  getOverdueDays,
  getTodayISO,
} from '../../utils/libraryHelpers';

type ReportKind = 'fines' | 'circulation' | 'inventory';

export const ReportsPanel: React.FC = () => {
  const { state, markFinePaid } = useLibrary();
  const [reportKind, setReportKind] = useState<ReportKind>('fines');
  const [search, setSearch] = useState('');
  const [fineFilter, setFineFilter] = useState<'all' | 'unpaid' | 'paid'>('all');

  const today = getTodayISO();

  const fineRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.issues
      .map((issue) => {
        const book = state.books.find((b) => b.id === issue.bookId);
        const student = state.students.find((s) => s.rollNo === issue.studentRollNo);
        const amount = getEffectiveFineAmount(issue, today);
        const status = getEffectiveFineStatus(issue, today);
        const lateDays =
          issue.status === 'returned' && issue.returnDate
            ? getOverdueDays(issue.dueDate, issue.returnDate)
            : getOverdueDays(issue.dueDate, today);
        return { issue, book, student, amount, status, lateDays };
      })
      .filter((row) => row.amount > 0)
      .filter((row) => (fineFilter === 'all' ? true : row.status === fineFilter))
      .filter((row) => {
        if (!q) return true;
        return (
          row.issue.id.toLowerCase().includes(q) ||
          row.issue.studentRollNo.toLowerCase().includes(q) ||
          (row.student?.name.toLowerCase().includes(q) ?? false) ||
          (row.book?.title.toLowerCase().includes(q) ?? false)
        );
      });
  }, [state.issues, state.books, state.students, search, fineFilter, today]);

  const circulationRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.issues
      .map((issue) => ({
        issue,
        book: state.books.find((b) => b.id === issue.bookId),
        student: state.students.find((s) => s.rollNo === issue.studentRollNo),
      }))
      .filter((row) => {
        if (!q) return true;
        return (
          row.issue.id.toLowerCase().includes(q) ||
          row.issue.studentRollNo.toLowerCase().includes(q) ||
          (row.student?.name.toLowerCase().includes(q) ?? false) ||
          (row.book?.title.toLowerCase().includes(q) ?? false)
        );
      });
  }, [state.issues, state.books, state.students, search]);

  const inventoryRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.books.filter((b) => {
      if (!q) return true;
      return (
        b.id.toLowerCase().includes(q) ||
        b.isbn.toLowerCase().includes(q) ||
        b.title.toLowerCase().includes(q) ||
        b.author.toLowerCase().includes(q) ||
        b.category.toLowerCase().includes(q)
      );
    });
  }, [state.books, search]);

  const totalUnpaid = fineRows
    .filter((r) => r.status === 'unpaid')
    .reduce((s, r) => s + r.amount, 0);
  const totalPaid = fineRows
    .filter((r) => r.status === 'paid')
    .reduce((s, r) => s + r.amount, 0);

  const handleExportCSV = () => {
    if (reportKind === 'fines') {
      downloadCSV(
        `library-fines-report-${today}.csv`,
        ['Issue ID', 'Roll No', 'Student Name', 'Book Title', 'Due Date', 'Late Days', 'Fine (PKR)', 'Status'],
        fineRows.map((r) => [
          r.issue.id,
          r.issue.studentRollNo,
          r.student?.name ?? '',
          r.book?.title ?? r.issue.bookId,
          r.issue.dueDate,
          r.lateDays,
          r.amount,
          r.status.toUpperCase(),
        ]),
      );
    } else if (reportKind === 'circulation') {
      downloadCSV(
        `library-circulation-report-${today}.csv`,
        ['Issue ID', 'Roll No', 'Student Name', 'Book ID', 'Book Title', 'Issue Date', 'Due Date', 'Return Date', 'Status'],
        circulationRows.map((r) => [
          r.issue.id,
          r.issue.studentRollNo,
          r.student?.name ?? '',
          r.issue.bookId,
          r.book?.title ?? '',
          r.issue.issueDate,
          r.issue.dueDate,
          r.issue.returnDate ?? 'Active',
          r.issue.status.toUpperCase(),
        ]),
      );
    } else {
      downloadCSV(
        `library-inventory-report-${today}.csv`,
        ['Book ID', 'ISBN', 'Title', 'Author', 'Category', 'Shelf', 'Total Copies', 'Available Copies'],
        inventoryRows.map((b) => [
          b.id,
          b.isbn,
          b.title,
          b.author,
          b.category,
          b.shelfLocation,
          b.totalCopies,
          b.availableCopies,
        ]),
      );
    }
  };

  return (
    <div className="space-y-4">
      {/* Official Print Header (Visible when printing) */}
      <div className="hidden print-only-block mb-6 border-b-2 border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <img
            src="/ptut-logo.png"
            alt="PTUT Logo"
            className="h-14 w-14 rounded-full object-contain"
          />
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Library Management System — Official Report
            </h2>
            <p className="text-xs text-slate-600">
              Department of Software Engineering Technology • Project #101 (Dr. Zaigham Mushtaq) •
              Generated on {formatDateDisplay(today)}
            </p>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-teal-200/80 bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-xl bg-slate-100 p-1 text-xs font-semibold">
            {(
              [
                ['fines', 'Fine Collection Report'],
                ['circulation', 'Circulation Report'],
                ['inventory', 'Book Inventory Report'],
              ] as [ReportKind, string][]
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => setReportKind(k)}
                className={`rounded-lg px-3 py-1.5 transition ${
                  reportKind === k ? 'bg-teal-700 text-white shadow-xs' : 'text-slate-600'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="relative">
            <Search className="absolute top-2.5 left-3 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter report rows..."
              className="w-52 rounded-xl border border-slate-200 py-1.5 pr-3 pl-8 text-xs focus:border-teal-600 focus:outline-none"
            />
          </div>

          {reportKind === 'fines' && (
            <select
              value={fineFilter}
              onChange={(e) => setFineFilter(e.target.value as 'all' | 'unpaid' | 'paid')}
              className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700"
            >
              <option value="all">All Fine Status</option>
              <option value="unpaid">Unpaid Only</option>
              <option value="paid">Paid Only</option>
            </select>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportCSV}
            className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-800"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
          >
            <Printer className="h-3.5 w-3.5" />
            Print Report
          </button>
        </div>
      </div>

      {/* Report Summary Strip for Fines */}
      {reportKind === 'fines' && (
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="print-card rounded-xl border border-indigo-200 bg-white p-4">
            <p className="text-xs font-semibold text-indigo-700">Total Fine Records</p>
            <p className="mt-1 text-xl font-bold text-slate-900">{fineRows.length}</p>
          </div>
          <div className="print-card rounded-xl border border-rose-200 bg-white p-4">
            <p className="text-xs font-semibold text-rose-700">Pending / Unpaid Fines</p>
            <p className="mt-1 text-xl font-bold text-rose-700">{formatPKR(totalUnpaid)}</p>
          </div>
          <div className="print-card rounded-xl border border-emerald-200 bg-white p-4">
            <p className="text-xs font-semibold text-emerald-700">Collected Fines</p>
            <p className="mt-1 text-xl font-bold text-emerald-700">{formatPKR(totalPaid)}</p>
          </div>
        </div>
      )}

      {/* Report Table */}
      <div className="print-card overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="overflow-x-auto">
          {reportKind === 'fines' && (
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-semibold">Issue ID</th>
                  <th className="px-4 py-3 font-semibold">Student</th>
                  <th className="px-4 py-3 font-semibold">Book</th>
                  <th className="px-4 py-3 font-semibold">Due Date</th>
                  <th className="px-4 py-3 font-semibold">Days Late</th>
                  <th className="px-4 py-3 font-semibold">Amount</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="no-print px-4 py-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {fineRows.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-slate-500">
                      No fine records match your filter.
                    </td>
                  </tr>
                ) : (
                  fineRows.map(({ issue, book, student, amount, status, lateDays }) => (
                    <tr key={issue.id}>
                      <td className="px-4 py-3 font-mono font-semibold text-indigo-700">
                        {issue.id}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-slate-900">
                          {student?.name ?? issue.studentRollNo}
                        </div>
                        <div className="font-mono text-[11px] text-violet-700">
                          {issue.studentRollNo}
                        </div>
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-800">
                        {book?.title ?? issue.bookId}
                      </td>
                      <td className="px-4 py-3">{formatDateDisplay(issue.dueDate)}</td>
                      <td className="px-4 py-3 font-semibold text-rose-700">{lateDays} days</td>
                      <td className="px-4 py-3 font-mono font-bold text-slate-900">
                        {formatPKR(amount)}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                            status === 'paid'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-rose-100 text-rose-700'
                          }`}
                        >
                          {status}
                        </span>
                      </td>
                      <td className="no-print px-4 py-3 text-right">
                        {issue.status === 'returned' && status === 'unpaid' ? (
                          <button
                            type="button"
                            onClick={() => markFinePaid(issue.id)}
                            className="rounded-lg bg-teal-700 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-teal-800"
                          >
                            Mark Paid
                          </button>
                        ) : (
                          <span className="text-[11px] text-slate-400">
                            {issue.status === 'issued' ? 'Return first' : 'Settled'}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}

          {reportKind === 'circulation' && (
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-semibold">Issue ID</th>
                  <th className="px-4 py-3 font-semibold">Roll No</th>
                  <th className="px-4 py-3 font-semibold">Student</th>
                  <th className="px-4 py-3 font-semibold">Book Title</th>
                  <th className="px-4 py-3 font-semibold">Issued</th>
                  <th className="px-4 py-3 font-semibold">Due</th>
                  <th className="px-4 py-3 font-semibold">Returned</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {circulationRows.map(({ issue, book, student }) => (
                  <tr key={issue.id}>
                    <td className="px-4 py-3 font-mono font-semibold text-indigo-700">
                      {issue.id}
                    </td>
                    <td className="px-4 py-3 font-mono text-violet-700">{issue.studentRollNo}</td>
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {student?.name ?? '—'}
                    </td>
                    <td className="px-4 py-3">{book?.title ?? issue.bookId}</td>
                    <td className="px-4 py-3">{formatDateDisplay(issue.issueDate)}</td>
                    <td className="px-4 py-3">{formatDateDisplay(issue.dueDate)}</td>
                    <td className="px-4 py-3">{formatDateDisplay(issue.returnDate)}</td>
                    <td className="px-4 py-3 capitalize font-semibold">{issue.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {reportKind === 'inventory' && (
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-semibold">ID</th>
                  <th className="px-4 py-3 font-semibold">ISBN</th>
                  <th className="px-4 py-3 font-semibold">Title</th>
                  <th className="px-4 py-3 font-semibold">Author</th>
                  <th className="px-4 py-3 font-semibold">Category</th>
                  <th className="px-4 py-3 font-semibold">Shelf</th>
                  <th className="px-4 py-3 font-semibold text-right">Stock</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {inventoryRows.map((b) => (
                  <tr key={b.id}>
                    <td className="px-4 py-3 font-mono font-semibold text-blue-700">{b.id}</td>
                    <td className="px-4 py-3 font-mono text-slate-500">{b.isbn}</td>
                    <td className="px-4 py-3 font-semibold text-slate-900">{b.title}</td>
                    <td className="px-4 py-3">{b.author}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-medium ${getCategoryBadgeClasses(b.category)}`}
                      >
                        {b.category}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono">{b.shelfLocation}</td>
                    <td className="px-4 py-3 text-right font-mono font-bold">
                      {b.availableCopies} / {b.totalCopies}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

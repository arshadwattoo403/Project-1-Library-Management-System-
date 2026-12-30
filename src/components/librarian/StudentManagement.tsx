import React, { useMemo, useState } from 'react';
import { Edit2, Eye, Plus, Search, Trash2, X } from 'lucide-react';
import { useLibrary } from '../../context/useLibrary';
import { Student } from '../../types/library';
import {
  formatDateDisplay,
  formatPKR,
  getActiveIssuedCountForStudent,
  getEffectiveFineAmount,
  getEffectiveFineStatus,
  getTodayISO,
} from '../../utils/libraryHelpers';

const EMPTY_STUDENT: Student = {
  rollNo: '',
  name: '',
  department: 'Software Engineering Technology',
  semester: '5th Semester',
  contact: '+92 300 ',
  email: '',
  joinedDate: getTodayISO(),
};

export const StudentManagement: React.FC = () => {
  const { state, addStudent, updateStudent, deleteStudent, notify } = useLibrary();
  const [searchQuery, setSearchQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRollNo, setEditingRollNo] = useState<string | null>(null);
  const [form, setForm] = useState<Student>(EMPTY_STUDENT);
  const [formError, setFormError] = useState('');
  const [inspectStudent, setInspectStudent] = useState<Student | null>(null);

  const today = getTodayISO();

  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return state.students.filter(
      (s) =>
        !q ||
        s.rollNo.toLowerCase().includes(q) ||
        s.name.toLowerCase().includes(q) ||
        s.department.toLowerCase().includes(q) ||
        s.semester.toLowerCase().includes(q) ||
        s.contact.toLowerCase().includes(q),
    );
  }, [state.students, searchQuery]);

  const openAddModal = () => {
    setEditingRollNo(null);
    setForm({ ...EMPTY_STUDENT, joinedDate: getTodayISO() });
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (student: Student) => {
    setEditingRollNo(student.rollNo);
    setForm(student);
    setFormError('');
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (editingRollNo) {
      const res = updateStudent(editingRollNo, {
        name: form.name.trim(),
        department: form.department.trim(),
        semester: form.semester.trim(),
        contact: form.contact.trim(),
        email: form.email.trim(),
      });
      if (!res.ok) {
        setFormError(res.message);
        return;
      }
      setModalOpen(false);
    } else {
      const res = addStudent({
        ...form,
        rollNo: form.rollNo.trim().toUpperCase(),
        name: form.name.trim(),
        email:
          form.email.trim() || `${form.rollNo.trim().toLowerCase()}@ptut.edu.pk`,
      });
      if (!res.ok) {
        setFormError(res.message);
        return;
      }
      setModalOpen(false);
    }
  };

  const handleDelete = (student: Student) => {
    const res = deleteStudent(student.rollNo);
    if (!res.ok) {
      notify('error', res.message);
    }
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-violet-200/80 bg-white p-4 shadow-xs">
        <div className="relative min-w-[240px] flex-1 max-w-md">
          <Search className="absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by Roll No (e.g. 24-ST-072), name, department..."
            className="w-full rounded-xl border border-slate-200 py-2 pr-3 pl-9 text-sm focus:border-violet-600 focus:ring-2 focus:ring-violet-600/20 focus:outline-none"
          />
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center gap-1.5 rounded-xl bg-violet-700 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-violet-800"
        >
          <Plus className="h-4 w-4" />
          Register Student
        </button>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3 font-semibold">Roll No</th>
                <th className="px-4 py-3 font-semibold">Student Name</th>
                <th className="px-4 py-3 font-semibold">Department &amp; Semester</th>
                <th className="px-4 py-3 font-semibold">Contact</th>
                <th className="px-4 py-3 font-semibold text-center">Active Issued</th>
                <th className="px-4 py-3 font-semibold text-right">Unpaid Fines</th>
                <th className="px-4 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-sm text-slate-500">
                    No student records match your search.
                  </td>
                </tr>
              ) : (
                filteredStudents.map((student) => {
                  const activeCount = getActiveIssuedCountForStudent(state, student.rollNo);
                  const unpaidFines = state.issues
                    .filter((i) => i.studentRollNo === student.rollNo)
                    .reduce((sum, i) => {
                      return getEffectiveFineStatus(i, today) === 'unpaid'
                        ? sum + getEffectiveFineAmount(i, today)
                        : sum;
                    }, 0);

                  return (
                    <tr key={student.rollNo} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3">
                        <span className="inline-block rounded-md bg-violet-50 px-2 py-0.5 font-mono text-xs font-bold text-violet-800 ring-1 ring-violet-200">
                          {student.rollNo}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-slate-900">{student.name}</div>
                        <div className="text-xs text-slate-500">{student.email}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="text-xs font-medium text-slate-800">
                          {student.department}
                        </div>
                        <span className="mt-0.5 inline-block rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-medium text-indigo-700">
                          {student.semester}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-700">
                        {student.contact}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold ${
                            activeCount > 0
                              ? 'bg-sky-100 text-sky-800'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {activeCount}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-xs font-bold">
                        {unpaidFines > 0 ? (
                          <span className="rounded-full bg-rose-50 px-2 py-0.5 text-rose-700 ring-1 ring-rose-200">
                            {formatPKR(unpaidFines)}
                          </span>
                        ) : (
                          <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-emerald-700">
                            Rs. 0
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setInspectStudent(student)}
                            className="rounded-lg border border-indigo-200 bg-indigo-50/60 p-1.5 text-indigo-700 transition hover:bg-indigo-100"
                            title="View loans & history"
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditModal(student)}
                            className="rounded-lg border border-violet-200 bg-violet-50/60 p-1.5 text-violet-700 transition hover:bg-violet-100"
                            title="Edit student"
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(student)}
                            className="rounded-lg border border-rose-200 bg-rose-50/60 p-1.5 text-rose-700 transition hover:bg-rose-100"
                            title="Remove student"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Student Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">
                {editingRollNo ? `Edit Student (${editingRollNo})` : 'Register New Student Member'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Roll Number *
                  </label>
                  <input
                    type="text"
                    required
                    disabled={Boolean(editingRollNo)}
                    value={form.rollNo}
                    onChange={(e) => setForm({ ...form, rollNo: e.target.value })}
                    placeholder="24-ST-090"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm uppercase disabled:bg-slate-100"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Sanaullah Khan"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Department *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.department}
                    onChange={(e) => setForm({ ...form, department: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Semester *
                  </label>
                  <select
                    value={form.semester}
                    onChange={(e) => setForm({ ...form, semester: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  >
                    {[
                      '1st Semester',
                      '2nd Semester',
                      '3rd Semester',
                      '4th Semester',
                      '5th Semester',
                      '6th Semester',
                      '7th Semester',
                      '8th Semester',
                    ].map((sem) => (
                      <option key={sem} value={sem}>
                        {sem}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Contact Number *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.contact}
                    onChange={(e) => setForm({ ...form, contact: e.target.value })}
                    placeholder="+92 300 1234567"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Email</label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="rollno@ptut.edu.pk"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              {formError && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                  {formError}
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-violet-700 px-4 py-2 text-xs font-semibold text-white hover:bg-violet-800"
                >
                  {editingRollNo ? 'Save Changes' : 'Register Student'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Inspect Student Loans Modal */}
      {inspectStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-start justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  {inspectStudent.name}{' '}
                  <span className="font-mono text-sm text-violet-700">
                    ({inspectStudent.rollNo})
                  </span>
                </h3>
                <p className="text-xs text-slate-500">
                  {inspectStudent.department} • {inspectStudent.semester} • {inspectStudent.contact}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInspectStudent(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-80 overflow-y-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 bg-slate-50 text-slate-500">
                  <tr>
                    <th className="px-3 py-2.5 font-semibold">Book</th>
                    <th className="px-3 py-2.5 font-semibold">Issued</th>
                    <th className="px-3 py-2.5 font-semibold">Due</th>
                    <th className="px-3 py-2.5 font-semibold">Status</th>
                    <th className="px-3 py-2.5 font-semibold text-right">Fine</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {state.issues.filter((i) => i.studentRollNo === inspectStudent.rollNo).length ===
                  0 ? (
                    <tr>
                      <td colSpan={5} className="px-3 py-6 text-center text-slate-500">
                        No borrowing records for this student yet.
                      </td>
                    </tr>
                  ) : (
                    state.issues
                      .filter((i) => i.studentRollNo === inspectStudent.rollNo)
                      .map((issue) => {
                        const book = state.books.find((b) => b.id === issue.bookId);
                        const fine = getEffectiveFineAmount(issue, today);
                        const fStatus = getEffectiveFineStatus(issue, today);
                        return (
                          <tr key={issue.id}>
                            <td className="px-3 py-2.5 font-medium text-slate-900">
                              {book?.title ?? issue.bookId}
                            </td>
                            <td className="px-3 py-2.5">{formatDateDisplay(issue.issueDate)}</td>
                            <td className="px-3 py-2.5">{formatDateDisplay(issue.dueDate)}</td>
                            <td className="px-3 py-2.5 capitalize">{issue.status}</td>
                            <td className="px-3 py-2.5 text-right font-semibold">
                              {fine > 0 ? (
                                <span
                                  className={
                                    fStatus === 'paid' ? 'text-emerald-700' : 'text-rose-700'
                                  }
                                >
                                  {formatPKR(fine)} ({fStatus})
                                </span>
                              ) : (
                                '—'
                              )}
                            </td>
                          </tr>
                        );
                      })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

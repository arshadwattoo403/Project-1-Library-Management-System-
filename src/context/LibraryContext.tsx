import React, { useEffect, useState } from 'react';
import {
  ActivityLog,
  ActivityType,
  AuthSession,
  Book,
  BookIssue,
  BookRequest,
  LibraryState,
  Student,
  UserRole,
} from '../types/library';
import { createInitialSeedData, DEFAULT_DEMO_STUDENT_ROLL } from '../data/seedData';
import { addDaysISO, calculateFinePKR, getTodayISO } from '../utils/libraryHelpers';
import { LibraryContext, LibraryContextValue, ToastMessage } from './useLibrary';

const STORAGE_KEY = 'ptut_lms_state_v1';
const AUTH_STORAGE_KEY = 'ptut_lms_auth_v1';

function loadInitialState(): LibraryState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as LibraryState;
      if (parsed && Array.isArray(parsed.books) && Array.isArray(parsed.students)) {
        return parsed;
      }
    }
  } catch {
    // Fallback to seed data
  }
  return createInitialSeedData();
}

function loadInitialSession(): AuthSession | null {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AuthSession;
      if (parsed && (parsed.role === 'librarian' || parsed.role === 'student')) {
        return parsed;
      }
    }
  } catch {
    // Ignore invalid session
  }
  return null;
}

function makeActivity(type: ActivityType, message: string, actor: string): ActivityLog {
  return {
    id: `ACT-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    timestamp: new Date().toISOString(),
    type,
    message,
    actor,
  };
}

export const LibraryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<LibraryState>(loadInitialState);
  const [session, setSession] = useState<AuthSession | null>(loadInitialSession);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  useEffect(() => {
    try {
      if (session) {
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
      } else {
        localStorage.removeItem(AUTH_STORAGE_KEY);
      }
    } catch {
      // Ignore
    }
  }, [session]);

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const notify = (tone: ToastMessage['tone'], text: string) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, tone, text }]);
    window.setTimeout(() => {
      dismissToast(id);
    }, 4200);
  };

  const loginAsRole = (role: UserRole, studentRollNo?: string) => {
    if (role === 'student') {
      const validRoll =
        studentRollNo && state.students.some((s) => s.rollNo === studentRollNo)
          ? studentRollNo
          : state.students[0]?.rollNo ?? DEFAULT_DEMO_STUDENT_ROLL;
      setSession({ role: 'student', studentRollNo: validRoll });
      const student = state.students.find((s) => s.rollNo === validRoll);
      notify('info', `Signed in to Student Portal as ${student?.name ?? validRoll} (${validRoll}).`);
    } else {
      setSession({ role: 'librarian' });
      notify('info', 'Signed in to Librarian (Admin) Control Panel.');
    }
  };

  const switchStudentDemo = (studentRollNo: string) => {
    const exists = state.students.find((s) => s.rollNo === studentRollNo);
    if (!exists) return;
    setSession({ role: 'student', studentRollNo });
    notify('info', `Switched active student view to ${exists.name} (${exists.rollNo}).`);
  };

  const logout = () => {
    setSession(null);
    notify('info', 'Signed out successfully.');
  };

  const resetDemoData = () => {
    const fresh = createInitialSeedData();
    const resetLog = makeActivity(
      'system_reset',
      'Demo dataset restored to initial Library Management System seed state.',
      session?.role === 'librarian' ? 'Librarian' : session?.studentRollNo ?? 'System',
    );
    setState({
      ...fresh,
      activities: [resetLog, ...fresh.activities],
    });
    if (session?.role === 'student') {
      setSession({ role: 'student', studentRollNo: DEFAULT_DEMO_STUDENT_ROLL });
    }
    notify('success', 'Demo data reset to fresh Pakistani university sample records.');
  };

  const addBook: LibraryContextValue['addBook'] = (bookInput) => {
    const trimmedTitle = bookInput.title.trim();
    const trimmedAuthor = bookInput.author.trim();
    const trimmedIsbn = bookInput.isbn.trim();
    if (!trimmedTitle || !trimmedAuthor || !trimmedIsbn) {
      return { ok: false, message: 'Book title, author, and ISBN are required.' };
    }
    const maxNum = state.books.reduce((max, b) => {
      const m = b.id.match(/BK-(\d+)/);
      return m ? Math.max(max, Number(m[1])) : max;
    }, 100);
    const id = bookInput.id?.trim() || `BK-${maxNum + 1}`;
    if (state.books.some((b) => b.id.toLowerCase() === id.toLowerCase())) {
      return { ok: false, message: `Book ID ${id} already exists.` };
    }

    const totalCopies = Math.max(1, Number(bookInput.totalCopies) || 1);
    const availableCopies = Math.min(totalCopies, Math.max(0, Number(bookInput.availableCopies ?? totalCopies)));

    const newBook: Book = {
      ...bookInput,
      id,
      isbn: trimmedIsbn,
      title: trimmedTitle,
      author: trimmedAuthor,
      totalCopies,
      availableCopies,
      shelfLocation: bookInput.shelfLocation.trim() || 'Rack GEN-01',
    };

    const updatedCategories = state.categories.includes(newBook.category)
      ? state.categories
      : [...state.categories, newBook.category];

    setState((prev) => ({
      ...prev,
      books: [newBook, ...prev.books],
      categories: updatedCategories,
      activities: [
        makeActivity('book_added', `Added book "${newBook.title}" (${newBook.id}, ${newBook.totalCopies} copies).`, 'Librarian'),
        ...prev.activities,
      ],
    }));
    notify('success', `Added "${newBook.title}" (${newBook.id}) to catalog.`);
    return { ok: true, message: 'Book added.' };
  };

  const updateBook: LibraryContextValue['updateBook'] = (id, updates) => {
    const existing = state.books.find((b) => b.id === id);
    if (!existing) return { ok: false, message: 'Book not found.' };

    const activeIssued = state.issues.filter((i) => i.bookId === id && i.status === 'issued').length;
    const nextTotal = updates.totalCopies !== undefined ? Math.max(activeIssued, Number(updates.totalCopies)) : existing.totalCopies;
    const nextAvailable =
      updates.availableCopies !== undefined
        ? Math.min(nextTotal - activeIssued, Math.max(0, Number(updates.availableCopies)))
        : Math.max(0, nextTotal - activeIssued);

    const updatedBook: Book = {
      ...existing,
      ...updates,
      totalCopies: nextTotal,
      availableCopies: nextAvailable,
    };

    const updatedCategories = state.categories.includes(updatedBook.category)
      ? state.categories
      : [...state.categories, updatedBook.category];

    setState((prev) => ({
      ...prev,
      books: prev.books.map((b) => (b.id === id ? updatedBook : b)),
      categories: updatedCategories,
      activities: [
        makeActivity('book_updated', `Updated catalog details for "${updatedBook.title}" (${id}).`, 'Librarian'),
        ...prev.activities,
      ],
    }));
    notify('success', `Updated "${updatedBook.title}" (${id}).`);
    return { ok: true, message: 'Book updated.' };
  };

  const deleteBook: LibraryContextValue['deleteBook'] = (id) => {
    const existing = state.books.find((b) => b.id === id);
    if (!existing) return { ok: false, message: 'Book not found.' };

    const activeIssues = state.issues.filter((i) => i.bookId === id && i.status === 'issued');
    if (activeIssues.length > 0) {
      return {
        ok: false,
        message: `Cannot delete ${existing.title}: ${activeIssues.length} copy/copies are currently issued.`,
      };
    }

    setState((prev) => ({
      ...prev,
      books: prev.books.filter((b) => b.id !== id),
      requests: prev.requests.filter((r) => !(r.bookId === id && r.status === 'pending')),
      activities: [
        makeActivity('book_updated', `Removed book "${existing.title}" (${id}) from catalog.`, 'Librarian'),
        ...prev.activities,
      ],
    }));
    notify('info', `Removed "${existing.title}" from catalog.`);
    return { ok: true, message: 'Book deleted.' };
  };

  const addStudent: LibraryContextValue['addStudent'] = (studentInput) => {
    const rollNo = studentInput.rollNo.trim().toUpperCase();
    const name = studentInput.name.trim();
    if (!rollNo || !name) {
      return { ok: false, message: 'Student Roll No and Name are required.' };
    }
    if (state.students.some((s) => s.rollNo.toUpperCase() === rollNo)) {
      return { ok: false, message: `Roll No ${rollNo} is already registered.` };
    }

    const newStudent: Student = {
      ...studentInput,
      rollNo,
      name,
      joinedDate: studentInput.joinedDate || getTodayISO(),
    };

    setState((prev) => ({
      ...prev,
      students: [newStudent, ...prev.students],
      activities: [
        makeActivity('student_added', `Registered member ${newStudent.name} (${newStudent.rollNo}).`, 'Librarian'),
        ...prev.activities,
      ],
    }));
    notify('success', `Registered student ${newStudent.name} (${newStudent.rollNo}).`);
    return { ok: true, message: 'Student registered.' };
  };

  const updateStudent: LibraryContextValue['updateStudent'] = (rollNo, updates) => {
    const existing = state.students.find((s) => s.rollNo === rollNo);
    if (!existing) return { ok: false, message: 'Student record not found.' };

    setState((prev) => ({
      ...prev,
      students: prev.students.map((s) => (s.rollNo === rollNo ? { ...s, ...updates } : s)),
    }));
    notify('success', `Updated record for ${updates.name ?? existing.name} (${rollNo}).`);
    return { ok: true, message: 'Student updated.' };
  };

  const deleteStudent: LibraryContextValue['deleteStudent'] = (rollNo) => {
    const existing = state.students.find((s) => s.rollNo === rollNo);
    if (!existing) return { ok: false, message: 'Student not found.' };

    const hasActiveIssues = state.issues.some((i) => i.studentRollNo === rollNo && i.status === 'issued');
    if (hasActiveIssues) {
      return {
        ok: false,
        message: `Cannot remove ${existing.name}: student still has active issued books.`,
      };
    }

    setState((prev) => ({
      ...prev,
      students: prev.students.filter((s) => s.rollNo !== rollNo),
      requests: prev.requests.filter((r) => !(r.studentRollNo === rollNo && r.status === 'pending')),
    }));
    notify('info', `Removed student record ${existing.name} (${rollNo}).`);
    return { ok: true, message: 'Student removed.' };
  };

  const issueBook: LibraryContextValue['issueBook'] = (bookId, studentRollNo, issueDateInput, dueDateInput) => {
    const book = state.books.find((b) => b.id === bookId);
    const student = state.students.find((s) => s.rollNo === studentRollNo);
    if (!book) return { ok: false, message: 'Selected book does not exist.' };
    if (!student) return { ok: false, message: 'Selected student does not exist.' };
    if (book.availableCopies <= 0) {
      return { ok: false, message: `"${book.title}" has 0 available copies right now.` };
    }

    const alreadyIssued = state.issues.some(
      (i) => i.bookId === bookId && i.studentRollNo === studentRollNo && i.status === 'issued',
    );
    if (alreadyIssued) {
      return { ok: false, message: `${student.name} already has an active copy of "${book.title}".` };
    }

    const issueDate = issueDateInput || getTodayISO();
    const dueDate = dueDateInput || addDaysISO(issueDate, 14);
    const maxIssueNum = state.issues.reduce((max, i) => {
      const m = i.id.match(/ISS-(\d+)/);
      return m ? Math.max(max, Number(m[1])) : max;
    }, 1000);
    const newIssue: BookIssue = {
      id: `ISS-${maxIssueNum + 1}`,
      bookId,
      studentRollNo,
      issueDate,
      dueDate,
      status: 'issued',
      fineAmount: 0,
      fineStatus: 'none',
    };

    setState((prev) => ({
      ...prev,
      books: prev.books.map((b) =>
        b.id === bookId ? { ...b, availableCopies: Math.max(0, b.availableCopies - 1) } : b,
      ),
      issues: [newIssue, ...prev.issues],
      activities: [
        makeActivity(
          'book_issued',
          `Issued "${book.title}" (${book.id}) to ${student.name} (${student.rollNo}), due ${dueDate}.`,
          'Librarian',
        ),
        ...prev.activities,
      ],
    }));

    notify('success', `Issued "${book.title}" to ${student.name} (${student.rollNo}).`);
    return { ok: true, message: 'Book issued.' };
  };

  const returnBook: LibraryContextValue['returnBook'] = (
    issueId,
    returnDateInput,
    markFinePaidImmediately = false,
  ) => {
    const issue = state.issues.find((i) => i.id === issueId);
    if (!issue || issue.status === 'returned') {
      return { ok: false, message: 'Active issue record not found.' };
    }
    const book = state.books.find((b) => b.id === issue.bookId);
    const student = state.students.find((s) => s.rollNo === issue.studentRollNo);

    const returnDate = returnDateInput || getTodayISO();
    const fineAmount = calculateFinePKR(issue.dueDate, returnDate);
    const fineStatus = fineAmount === 0 ? 'none' : markFinePaidImmediately ? 'paid' : 'unpaid';

    setState((prev) => ({
      ...prev,
      books: prev.books.map((b) =>
        b.id === issue.bookId
          ? { ...b, availableCopies: Math.min(b.totalCopies, b.availableCopies + 1) }
          : b,
      ),
      issues: prev.issues.map((i) =>
        i.id === issueId
          ? {
              ...i,
              status: 'returned',
              returnDate,
              fineAmount,
              fineStatus,
              finePaidDate: fineStatus === 'paid' ? returnDate : undefined,
            }
          : i,
      ),
      activities: [
        makeActivity(
          'book_returned',
          `Returned "${book?.title ?? issue.bookId}" from ${student?.name ?? issue.studentRollNo}${
            fineAmount > 0 ? ` (Fine: Rs. ${fineAmount} — ${fineStatus.toUpperCase()})` : ' (On time)'
          }.`,
          'Librarian',
        ),
        ...prev.activities,
      ],
    }));

    notify(
      'success',
      fineAmount > 0
        ? `Book returned. Overdue fine: Rs. ${fineAmount} (${fineStatus}).`
        : `Book "${book?.title ?? issue.bookId}" returned on time.`,
    );
    return { ok: true, message: 'Book returned.' };
  };

  const markFinePaid: LibraryContextValue['markFinePaid'] = (issueId) => {
    const issue = state.issues.find((i) => i.id === issueId);
    if (!issue || issue.fineAmount <= 0 || issue.fineStatus === 'paid') {
      return { ok: false, message: 'No unpaid fine found for this record.' };
    }
    const student = state.students.find((s) => s.rollNo === issue.studentRollNo);
    const paidDate = getTodayISO();

    setState((prev) => ({
      ...prev,
      issues: prev.issues.map((i) =>
        i.id === issueId ? { ...i, fineStatus: 'paid', finePaidDate: paidDate } : i,
      ),
      activities: [
        makeActivity(
          'fine_paid',
          `Collected Rs. ${issue.fineAmount} fine from ${student?.name ?? issue.studentRollNo} (${issue.id}).`,
          'Librarian',
        ),
        ...prev.activities,
      ],
    }));
    notify('success', `Marked Rs. ${issue.fineAmount} fine as paid.`);
    return { ok: true, message: 'Fine marked paid.' };
  };

  const createBookRequest: LibraryContextValue['createBookRequest'] = (bookId, studentRollNo, note) => {
    const book = state.books.find((b) => b.id === bookId);
    const student = state.students.find((s) => s.rollNo === studentRollNo);
    if (!book || !student) return { ok: false, message: 'Book or student not found.' };
    if (book.availableCopies <= 0) {
      return { ok: false, message: `"${book.title}" is currently out of stock.` };
    }

    const alreadyIssued = state.issues.some(
      (i) => i.bookId === bookId && i.studentRollNo === studentRollNo && i.status === 'issued',
    );
    if (alreadyIssued) {
      return { ok: false, message: 'You already have this book currently issued.' };
    }

    const pendingExists = state.requests.some(
      (r) => r.bookId === bookId && r.studentRollNo === studentRollNo && r.status === 'pending',
    );
    if (pendingExists) {
      return { ok: false, message: 'You already have a pending request for this book.' };
    }

    const maxReqNum = state.requests.reduce((max, r) => {
      const m = r.id.match(/REQ-(\d+)/);
      return m ? Math.max(max, Number(m[1])) : max;
    }, 2000);

    const newReq: BookRequest = {
      id: `REQ-${maxReqNum + 1}`,
      bookId,
      studentRollNo,
      requestDate: getTodayISO(),
      status: 'pending',
      note: note?.trim() || 'Requested via Student Portal.',
    };

    setState((prev) => ({
      ...prev,
      requests: [newReq, ...prev.requests],
      activities: [
        makeActivity(
          'request_created',
          `${student.name} (${student.rollNo}) requested "${book.title}" (${book.id}).`,
          student.rollNo,
        ),
        ...prev.activities,
      ],
    }));

    notify('success', `Book request submitted for "${book.title}". Sent to Librarian queue.`);
    return { ok: true, message: 'Request created.' };
  };

  const cancelBookRequest: LibraryContextValue['cancelBookRequest'] = (requestId) => {
    const req = state.requests.find((r) => r.id === requestId && r.status === 'pending');
    if (!req) return { ok: false, message: 'Pending request not found.' };

    setState((prev) => ({
      ...prev,
      requests: prev.requests.filter((r) => r.id !== requestId),
    }));
    notify('info', 'Book request cancelled.');
    return { ok: true, message: 'Request cancelled.' };
  };

  const approveBookRequest: LibraryContextValue['approveBookRequest'] = (requestId, dueDateInput) => {
    const req = state.requests.find((r) => r.id === requestId && r.status === 'pending');
    if (!req) return { ok: false, message: 'Pending request not found.' };

    const book = state.books.find((b) => b.id === req.bookId);
    const student = state.students.find((s) => s.rollNo === req.studentRollNo);
    if (!book || !student) return { ok: false, message: 'Book or student record missing.' };
    if (book.availableCopies <= 0) {
      return { ok: false, message: `Cannot approve: "${book.title}" has 0 copies available.` };
    }
    const alreadyIssued = state.issues.some(
      (i) => i.bookId === req.bookId && i.studentRollNo === req.studentRollNo && i.status === 'issued',
    );
    if (alreadyIssued) {
      return { ok: false, message: `${student.name} already has "${book.title}" issued.` };
    }

    const today = getTodayISO();
    const dueDate = dueDateInput || addDaysISO(today, 14);
    const maxIssueNum = state.issues.reduce((max, i) => {
      const m = i.id.match(/ISS-(\d+)/);
      return m ? Math.max(max, Number(m[1])) : max;
    }, 1000);

    const newIssue: BookIssue = {
      id: `ISS-${maxIssueNum + 1}`,
      bookId: req.bookId,
      studentRollNo: req.studentRollNo,
      issueDate: today,
      dueDate,
      status: 'issued',
      fineAmount: 0,
      fineStatus: 'none',
    };

    setState((prev) => ({
      ...prev,
      books: prev.books.map((b) =>
        b.id === req.bookId ? { ...b, availableCopies: Math.max(0, b.availableCopies - 1) } : b,
      ),
      issues: [newIssue, ...prev.issues],
      requests: prev.requests.map((r) =>
        r.id === requestId ? { ...r, status: 'approved', reviewedDate: today } : r,
      ),
      activities: [
        makeActivity(
          'request_approved',
          `Approved ${req.id}: issued "${book.title}" to ${student.name} (${student.rollNo}), due ${dueDate}.`,
          'Librarian',
        ),
        ...prev.activities,
      ],
    }));

    notify('success', `Approved request ${req.id} & issued "${book.title}" to ${student.name}.`);
    return { ok: true, message: 'Request approved and book issued.' };
  };

  const rejectBookRequest: LibraryContextValue['rejectBookRequest'] = (requestId, reason) => {
    const req = state.requests.find((r) => r.id === requestId && r.status === 'pending');
    if (!req) return { ok: false, message: 'Pending request not found.' };
    const book = state.books.find((b) => b.id === req.bookId);
    const student = state.students.find((s) => s.rollNo === req.studentRollNo);
    const today = getTodayISO();

    setState((prev) => ({
      ...prev,
      requests: prev.requests.map((r) =>
        r.id === requestId
          ? {
              ...r,
              status: 'rejected',
              reviewedDate: today,
              note: reason?.trim() || 'Declined by Librarian.',
            }
          : r,
      ),
      activities: [
        makeActivity(
          'request_rejected',
          `Rejected request ${req.id} for "${book?.title ?? req.bookId}" by ${student?.name ?? req.studentRollNo}.`,
          'Librarian',
        ),
        ...prev.activities,
      ],
    }));

    notify('info', `Rejected request ${req.id}.`);
    return { ok: true, message: 'Request rejected.' };
  };

  return (
    <LibraryContext.Provider
      value={{
        state,
        session,
        toasts,
        dismissToast,
        notify,
        loginAsRole,
        switchStudentDemo,
        logout,
        resetDemoData,
        addBook,
        updateBook,
        deleteBook,
        addStudent,
        updateStudent,
        deleteStudent,
        issueBook,
        returnBook,
        markFinePaid,
        createBookRequest,
        cancelBookRequest,
        approveBookRequest,
        rejectBookRequest,
      }}
    >
      {children}
    </LibraryContext.Provider>
  );
};

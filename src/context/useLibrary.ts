import { createContext, useContext } from 'react';
import { AuthSession, Book, LibraryState, Student, UserRole } from '../types/library';

export interface ToastMessage {
  id: string;
  tone: 'success' | 'error' | 'info';
  text: string;
}

export interface ActionResult {
  ok: boolean;
  message: string;
}

export interface LibraryContextValue {
  state: LibraryState;
  session: AuthSession | null;
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
  notify: (tone: ToastMessage['tone'], text: string) => void;
  loginAsRole: (role: UserRole, studentRollNo?: string) => void;
  switchStudentDemo: (studentRollNo: string) => void;
  logout: () => void;
  resetDemoData: () => void;
  addBook: (book: Omit<Book, 'id'> & { id?: string }) => ActionResult;
  updateBook: (id: string, updates: Partial<Omit<Book, 'id'>>) => ActionResult;
  deleteBook: (id: string) => ActionResult;
  addStudent: (student: Student) => ActionResult;
  updateStudent: (rollNo: string, updates: Partial<Omit<Student, 'rollNo'>>) => ActionResult;
  deleteStudent: (rollNo: string) => ActionResult;
  issueBook: (
    bookId: string,
    studentRollNo: string,
    issueDate?: string,
    dueDate?: string,
  ) => ActionResult;
  returnBook: (
    issueId: string,
    returnDate?: string,
    markFinePaidImmediately?: boolean,
  ) => ActionResult;
  markFinePaid: (issueId: string) => ActionResult;
  createBookRequest: (bookId: string, studentRollNo: string, note?: string) => ActionResult;
  cancelBookRequest: (requestId: string) => ActionResult;
  approveBookRequest: (requestId: string, dueDate?: string) => ActionResult;
  rejectBookRequest: (requestId: string, reason?: string) => ActionResult;
}

export const LibraryContext = createContext<LibraryContextValue | null>(null);

export function useLibrary(): LibraryContextValue {
  const ctx = useContext(LibraryContext);
  if (!ctx) {
    throw new Error('useLibrary must be used within a LibraryProvider');
  }
  return ctx;
}

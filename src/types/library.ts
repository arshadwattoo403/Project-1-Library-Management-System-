export type UserRole = 'librarian' | 'student';

export interface AuthSession {
  role: UserRole;
  studentRollNo?: string;
}

export interface Book {
  id: string; // e.g., BK-101
  isbn: string;
  title: string;
  author: string;
  category: string;
  totalCopies: number;
  availableCopies: number;
  shelfLocation: string;
  publisher?: string;
  year?: number;
}

export interface Student {
  rollNo: string; // e.g., 24-ST-072
  name: string;
  department: string;
  semester: string;
  contact: string;
  email: string;
  joinedDate: string;
}

export type IssueStatus = 'issued' | 'returned';
export type FineStatus = 'none' | 'unpaid' | 'paid';

export interface BookIssue {
  id: string; // e.g., ISS-1001
  bookId: string;
  studentRollNo: string;
  issueDate: string; // YYYY-MM-DD
  dueDate: string; // YYYY-MM-DD
  returnDate?: string; // YYYY-MM-DD
  status: IssueStatus;
  fineAmount: number; // Recorded fine in PKR upon return
  fineStatus: FineStatus;
  finePaidDate?: string;
}

export type RequestStatus = 'pending' | 'approved' | 'rejected';

export interface BookRequest {
  id: string; // e.g., REQ-2001
  bookId: string;
  studentRollNo: string;
  requestDate: string; // YYYY-MM-DD
  status: RequestStatus;
  note?: string;
  reviewedDate?: string;
}

export type ActivityType =
  | 'book_added'
  | 'book_updated'
  | 'book_issued'
  | 'book_returned'
  | 'request_created'
  | 'request_approved'
  | 'request_rejected'
  | 'fine_paid'
  | 'student_added'
  | 'system_reset';

export interface ActivityLog {
  id: string;
  timestamp: string; // ISO string
  type: ActivityType;
  message: string;
  actor: string;
}

export interface LibraryState {
  books: Book[];
  categories: string[];
  students: Student[];
  issues: BookIssue[];
  requests: BookRequest[];
  activities: ActivityLog[];
}

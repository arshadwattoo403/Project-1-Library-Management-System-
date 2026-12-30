import { BookIssue, LibraryState } from '../types/library';

export const FINE_PER_DAY_PKR = 20;

export function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysISO(baseDateISO: string, days: number): string {
  const [y, m, d] = baseDateISO.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  dt.setDate(dt.getDate() + days);
  const yy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, '0');
  const dd = String(dt.getDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

export function diffDays(fromISO: string, toISO: string): number {
  const [fy, fm, fd] = fromISO.split('-').map(Number);
  const [ty, tm, td] = toISO.split('-').map(Number);
  const fromUtc = Date.UTC(fy, (fm || 1) - 1, fd || 1);
  const toUtc = Date.UTC(ty, (tm || 1) - 1, td || 1);
  return Math.round((toUtc - fromUtc) / (1000 * 60 * 60 * 24));
}

export function getOverdueDays(dueDateISO: string, referenceDateISO: string = getTodayISO()): number {
  const days = diffDays(dueDateISO, referenceDateISO);
  return days > 0 ? days : 0;
}

export function calculateFinePKR(
  dueDateISO: string,
  returnOrRefDateISO: string = getTodayISO(),
  ratePerDay: number = FINE_PER_DAY_PKR,
): number {
  return getOverdueDays(dueDateISO, returnOrRefDateISO) * ratePerDay;
}

export function isIssueOverdue(issue: BookIssue, todayISO: string = getTodayISO()): boolean {
  return issue.status === 'issued' && getOverdueDays(issue.dueDate, todayISO) > 0;
}

export function getEffectiveFineAmount(issue: BookIssue, todayISO: string = getTodayISO()): number {
  if (issue.status === 'returned') {
    return issue.fineAmount;
  }
  return calculateFinePKR(issue.dueDate, todayISO);
}

export function getEffectiveFineStatus(issue: BookIssue, todayISO: string = getTodayISO()): 'none' | 'unpaid' | 'paid' {
  if (issue.status === 'returned') {
    return issue.fineStatus;
  }
  return getEffectiveFineAmount(issue, todayISO) > 0 ? 'unpaid' : 'none';
}

export function formatPKR(amount: number): string {
  return `Rs. ${amount.toLocaleString('en-PK')}`;
}

export function formatDateDisplay(iso?: string): string {
  if (!iso) return '—';
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return iso;
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('en-PK', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatTimestamp(iso: string): string {
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return iso;
  return dt.toLocaleString('en-PK', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function getActiveIssuedCountForStudent(state: LibraryState, rollNo: string): number {
  return state.issues.filter((i) => i.studentRollNo === rollNo && i.status === 'issued').length;
}

export function getCategoryBadgeClasses(category: string): string {
  const map: Record<string, string> = {
    'Software Engineering': 'bg-indigo-50 text-indigo-800 ring-1 ring-indigo-200',
    'Database Systems': 'bg-violet-50 text-violet-800 ring-1 ring-violet-200',
    'Programming & Algorithms': 'bg-blue-50 text-blue-800 ring-1 ring-blue-200',
    'Artificial Intelligence': 'bg-rose-50 text-rose-800 ring-1 ring-rose-200',
    'Operating Systems & Networks': 'bg-cyan-50 text-cyan-800 ring-1 ring-cyan-200',
    'Mathematics & Discrete Structures': 'bg-amber-50 text-amber-800 ring-1 ring-amber-200',
    'Pakistan & Islamic Studies': 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200',
  };
  return map[category] ?? 'bg-slate-100 text-slate-700 ring-1 ring-slate-200';
}

export function getCategoryBarClass(category: string): string {
  const map: Record<string, string> = {
    'Software Engineering': 'bg-indigo-600',
    'Database Systems': 'bg-violet-600',
    'Programming & Algorithms': 'bg-blue-600',
    'Artificial Intelligence': 'bg-rose-500',
    'Operating Systems & Networks': 'bg-cyan-600',
    'Mathematics & Discrete Structures': 'bg-amber-500',
    'Pakistan & Islamic Studies': 'bg-emerald-600',
  };
  return map[category] ?? 'bg-slate-600';
}

export function downloadCSV(filename: string, headers: string[], rows: (string | number)[][]): void {
  const escapeCell = (value: string | number): string => {
    const str = String(value ?? '');
    if (/[",\n]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const csvLines = [
    headers.map(escapeCell).join(','),
    ...rows.map((row) => row.map(escapeCell).join(',')),
  ];

  const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

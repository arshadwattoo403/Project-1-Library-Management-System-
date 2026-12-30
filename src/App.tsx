import React from 'react';
import { LibraryProvider } from './context/LibraryContext';
import { useLibrary } from './context/useLibrary';
import { LoginScreen } from './components/LoginScreen';
import { TopBar } from './components/TopBar';
import { ToastContainer } from './components/ToastContainer';
import { LibrarianPortal } from './components/librarian/LibrarianPortal';
import { StudentPortal } from './components/student/StudentPortal';

const AppShell: React.FC = () => {
  const { session } = useLibrary();

  if (!session) {
    return (
      <>
        <LoginScreen />
        <ToastContainer />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <TopBar />
      <main className="flex-1">
        {session.role === 'librarian' ? <LibrarianPortal /> : <StudentPortal />}
      </main>
      <footer className="no-print border-t border-slate-200 bg-white py-4 text-center text-xs text-slate-500">
        Project #101 • Library Management System • Punjab Tianjin University of Technology (Dept.
        of Software Engineering Technology) • Supervisor: Dr. Zaigham Mushtaq
      </footer>
      <ToastContainer />
    </div>
  );
};

export function App() {
  return (
    <LibraryProvider>
      <AppShell />
    </LibraryProvider>
  );
}

export default App;

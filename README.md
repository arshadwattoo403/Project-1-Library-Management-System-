# Library Management System — Project #101

A modern, dual-portal web-based **Library Management System** developed for **Project 1 (Lab)** in the **Department of Software Engineering Technology, Punjab Tianjin University of Technology (PTUT), Lahore** under the supervision of **Dr. Zaigham Mushtaq**.

---

## Academic Metadata

| Field | Details |
| :--- | :--- |
| **University** | Punjab Tianjin University of Technology (PTUT), Lahore |
| **Department** | Department of Software Engineering Technology |
| **Semester** | 5th Semester |
| **Subject** | Project 1 (Lab) |
| **Professor / Supervisor** | Dr. Zaigham Mushtaq |
| **Project ID & Title** | Project #101 — Library Management System |
| **Specialization** | Software Development / Database Management |

---

## Key Features & Dual-Portal Architecture

### 1. Unified Login & Quick Demo Switcher
- **One-Click Evaluator Access**: Launch directly into either **"Login as Librarian (Admin)"** or **"Login as Student (Member)"** (`24-ST-072` — Muhammad Hamza Tariq).
- **Manual Sign-In Support**: Log in using a Librarian Staff ID or any registered PTUT student Roll Number (e.g., `24-ST-072`, `24-ST-015`, `24-ST-038`, `24-ST-051`, `23-ST-104`).
- **Top-Bar Role Switcher & Reset Demo Data**: Switch seamlessly between portals, preview different student profiles, or restore the pre-populated Pakistani university sample dataset at any time.

### 2. Portal 1: Librarian / Admin Portal
- **Dashboard Overview**: Live summary cards (Total Books & Copies, Available Books, Issued Books, Overdue & Total Fines), category stock breakdown, pending request quick actions, overdue watchlist, and recent activity feed.
- **Book Management**: Add, edit, delete, and search catalog titles by Book ID, ISBN, Title, Author, Category, Total/Available Copies, and Shelf Location (`Rack SE-01`, etc.).
- **Student / Member Management**: Register, edit, and manage student records (Roll No, Name, Department, Semester, Contact, Email) with live-computed Active Issued Books and Unpaid Fines.
- **Book Issuing, Returning & Request Queue**: Approve/reject student book requests (automatically issues copy & updates stock), issue books directly with custom due dates, and process returns with date-aware overdue verification.
- **Automated Fine Calculation**: Automatically computes overdue fines at **Rs. 20 per day late** for both active overdue loans and returned books, tracking `Paid` vs `Unpaid` status.
- **Printable & Exportable Reports**: Live search/filter across Fine Collection, Circulation, and Book Inventory reports with one-click **Print Report** and **Export CSV**.

### 3. Portal 2: Student / Member Portal
- **Browse & Search Catalog**: Live search and category filtering with real-time copy availability and shelf rack locations.
- **One-Click Book Reservation**: Request/reserve available books directly into the Librarian's approval queue.
- **My Issued Books & Fines**: Track currently issued books, due dates, overdue alerts, request statuses, return history, and pending/settled fines.

---

## Technology Stack

- **Frontend Framework**: React 18 + TypeScript + Vite
- **Styling**: Tailwind CSS v4 + Lucide React Icons
- **State & Persistence**: React Context + Browser `localStorage` (`ptut_lms_state_v1`) pre-seeded with realistic Pakistani university library records
- **Routing & Hosting**: Vercel SPA (`vercel.json` rewrites) — zero backend/XAMPP required

---

## Local Development

```bash
npm install
npm run dev
```

Build & lint verification:

```bash
npm run lint
npm run build
```

---

## Deploying to Vercel

This project includes `vercel.json` for clean client-side SPA routing and builds statically into `dist/`.

1. Install Vercel CLI (or use `npx`):
   ```bash
   npm i -g vercel
   ```
2. Deploy to production:
   ```bash
   vercel --prod
   ```

---

## Documentation & Database Files

- [Database Schema & ER Diagram](docs/DATABASE_SCHEMA.md)
- [System Flowchart](docs/SYSTEM_FLOWCHART.md)
- [Relational MySQL Schema & Sample Inserts](database/schema.sql)
- [JSON Database Snapshot](database/library_data.json)

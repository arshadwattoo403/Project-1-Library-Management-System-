# Database Schema & ER Diagram — Library Management System

This document defines the relational database design for **Project #101 (Library Management System)** and explains how the normalized entity model is implemented in the browser-persistent `localStorage` store for serverless Vercel deployment.

---

## Entity-Relationship (ER) Diagram

```mermaid
erDiagram
    CATEGORY ||--o{ BOOK : classifies
    BOOK ||--o{ BOOK_ISSUE : "issued in"
    STUDENT ||--o{ BOOK_ISSUE : borrows
    BOOK ||--o{ BOOK_REQUEST : "requested for"
    STUDENT ||--o{ BOOK_REQUEST : submits
    BOOK_ISSUE ||--o| FINE_RECORD : generates
    STUDENT ||--o{ ACTIVITY_LOG : triggers

    CATEGORY {
        string name PK "e.g., Software Engineering"
    }

    BOOK {
        string id PK "e.g., BK-101"
        string isbn UK "ISBN-13"
        string title
        string author
        string category FK
        int totalCopies
        int availableCopies
        string shelfLocation "e.g., Rack SE-01"
        string publisher
        int year
    }

    STUDENT {
        string rollNo PK "e.g., 24-ST-072"
        string name
        string department
        string semester
        string contact
        string email
        date joinedDate
    }

    BOOK_ISSUE {
        string id PK "e.g., ISS-1001"
        string bookId FK
        string studentRollNo FK
        date issueDate
        date dueDate
        date returnDate "Nullable until returned"
        enum status "issued | returned"
        int fineAmount "PKR (Rs. 20/day late)"
        enum fineStatus "none | unpaid | paid"
        date finePaidDate "Nullable"
    }

    BOOK_REQUEST {
        string id PK "e.g., REQ-2001"
        string bookId FK
        string studentRollNo FK
        date requestDate
        enum status "pending | approved | rejected"
        string note
        date reviewedDate
    }

    FINE_RECORD {
        string issueId PK,FK
        int daysLate "max(0, returnOrToday - dueDate)"
        int ratePerDay "Rs. 20 PKR"
        int totalAmount
        enum paymentStatus "unpaid | paid"
    }

    ACTIVITY_LOG {
        string id PK
        datetime timestamp
        enum type
        string message
        string actor
    }
```

---

## Table & Field Explanations

1. **`BOOK` (`books[]`)**:
   - Primary Key: `id` (`BK-101`, `BK-102`, ...), paired with unique `isbn`.
   - Tracks `totalCopies` and real-time `availableCopies`. Every approved request or direct issue decrements `availableCopies` by `1`; every return increments it by `1` (capped at `totalCopies`).
2. **`STUDENT` (`students[]`)**:
   - Primary Key: `rollNo` (standard PTUT roll format such as `24-ST-072`).
   - Stores academic department, semester, phone contact, and institutional email. Active issued counts are derived dynamically by counting `BOOK_ISSUE` records where `status === 'issued'`.
3. **`BOOK_ISSUE` (`issues[]`)**:
   - Bridge entity connecting `STUDENT` and `BOOK` for circulation tracking.
   - Records `issueDate`, `dueDate`, optional `returnDate`, `status`, and fine settlement state (`fineAmount`, `fineStatus`, `finePaidDate`).
4. **`BOOK_REQUEST` (`requests[]`)**:
   - Connects `STUDENT` and `BOOK` for self-service reservations from the Student Portal.
   - Prevents duplicate pending requests or requesting an already-issued title. Approving a request atomically creates a `BOOK_ISSUE` row and transitions the request to `approved`.
5. **Automated Fine Derivation (`FINE_RECORD` logic)**:
   - Calculated via `max(0, diffDays(dueDate, returnDate || today)) * 20` PKR.
   - While a book is unreturned and past `dueDate`, the fine accrues dynamically each day; upon return, the final `fineAmount` is persisted and marked `unpaid` until collected by the Librarian.
6. **Client-Side Persistence (`localStorage`)**:
   - All collections are serialized atomically under `ptut_lms_state_v1` in `localStorage` so evaluators can test CRUD, approvals, returns, and fine payments immediately on Vercel without provisioning MySQL or XAMPP.

# System Flowchart — Library Management System

This flowchart illustrates end-to-end navigation and operational workflows across the unified login gateway, **Portal 1 (Librarian / Admin)**, and **Portal 2 (Student / Member)**.

```mermaid
flowchart TD
    Start([Open Web Application]) --> CheckAuth{Session in localStorage?}
    CheckAuth -- No --> Login[Unified Login & Quick Demo Screen]
    CheckAuth -- Yes --> RoleRoute{Active User Role?}

    Login -->|One-Click / Credentials| RoleSelect{Selected Role}
    RoleSelect -->|Librarian| RoleRoute
    RoleSelect -->|Student| RoleRoute

    %% Librarian Portal Flow
    RoleRoute -->|Librarian Admin| LibDash[Librarian Dashboard Overview]
    LibDash --> LibNav{Select Module}

    LibNav --> BookCRUD[Book Management: Add / Edit / Delete / Search]
    LibNav --> StuCRUD[Student Management: Register / Edit / Inspect]
    LibNav --> CircMod[Circulation & Requests Module]
    LibNav --> RepMod[Reports & Fine Collection]

    CircMod --> ReqQueue{Pending Student Request?}
    ReqQueue -->|Approve| CheckStock{Available Copies > 0?}
    CheckStock -- Yes --> IssueCreate[Create Issue Record & Decrement Stock]
    CheckStock -- No --> BlockApprove[Show Out-of-Stock Error]
    ReqQueue -->|Reject| MarkRejected[Update Request Status = Rejected]

    CircMod --> DirectIssue[Direct Book Issue Form] --> CheckStock
    CircMod --> ReturnProc[Process Book Return]
    ReturnProc --> CalcFine[Calculate Fine: max(0, ReturnDate - DueDate) x Rs. 20]
    CalcFine --> FineCheck{Fine > Rs. 0?}
    FineCheck -- Yes --> FineChoice{Paid Immediately?}
    FineChoice -- Yes --> SavePaid[Increment Stock & Save Fine = Paid]
    FineChoice -- No --> SaveUnpaid[Increment Stock & Save Fine = Unpaid]
    FineCheck -- No --> SaveClean[Increment Stock & Save Fine = None]

    RepMod --> PrintCSV[Filter / Print Report / Export CSV]

    %% Student Portal Flow
    RoleRoute -->|Student Member| StuPortal[Student Portal Home]
    StuPortal --> StuNav{Select Tab}
    StuNav --> Catalog[Browse & Search Book Catalog]
    Catalog --> ReqBtn{Click Request / Reserve}
    ReqBtn -->|Available & Not Duplicate| AddQueue[Add Pending Request to Librarian Queue]
    StuNav --> MyBooks[My Issued Books, Requests & Fines]
    MyBooks --> ViewFines[View Active Due Dates, Accrued Fines & History]

    %% Role Switch & Reset
    LibDash -.->|Top Bar| SwitchOrReset[Switch Role / Reset Demo Data / Logout]
    StuPortal -.->|Top Bar| SwitchOrReset
    SwitchOrReset -->|Reset| SeedRestore[Restore Pakistani University Seed Data]
    SwitchOrReset -->|Logout| Login
```

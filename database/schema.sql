-- ============================================================================
-- Library Management System (Project #101)
-- Department of Software Engineering Technology
-- Punjab Tianjin University of Technology (PTUT), Lahore
-- Subject: Project 1 (Lab) | Supervisor: Dr. Zaigham Mushtaq
-- ============================================================================
-- Note: The live web app uses browser localStorage (ptut_lms_state_v1) seeded
-- from src/data/seedData.ts for zero-backend Vercel deployment. This SQL file
-- provides the equivalent relational MySQL schema & sample records for
-- academic review and database inspection.
-- ============================================================================

CREATE DATABASE IF NOT EXISTS library_management_system;
USE library_management_system;

-- 1. Categories Table
CREATE TABLE IF NOT EXISTS categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE
);

-- 2. Books Table
CREATE TABLE IF NOT EXISTS books (
    id VARCHAR(20) PRIMARY KEY,
    isbn VARCHAR(30) NOT NULL UNIQUE,
    title VARCHAR(255) NOT NULL,
    author VARCHAR(255) NOT NULL,
    category_name VARCHAR(100) NOT NULL,
    total_copies INT NOT NULL CHECK (total_copies >= 1),
    available_copies INT NOT NULL CHECK (available_copies >= 0),
    shelf_location VARCHAR(50) NOT NULL,
    publisher VARCHAR(120) NULL,
    publication_year INT NULL,
    CONSTRAINT fk_books_category FOREIGN KEY (category_name) REFERENCES categories(name)
        ON UPDATE CASCADE ON DELETE RESTRICT
);

-- 3. Students / Members Table
CREATE TABLE IF NOT EXISTS students (
    roll_no VARCHAR(30) PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    department VARCHAR(150) NOT NULL,
    semester VARCHAR(50) NOT NULL,
    contact VARCHAR(30) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    joined_date DATE NOT NULL
);

-- 4. Book Issues & Fine Tracking Table (Rate: Rs. 20 / day late)
CREATE TABLE IF NOT EXISTS book_issues (
    id VARCHAR(20) PRIMARY KEY,
    book_id VARCHAR(20) NOT NULL,
    student_roll_no VARCHAR(30) NOT NULL,
    issue_date DATE NOT NULL,
    due_date DATE NOT NULL,
    return_date DATE NULL,
    status ENUM('issued', 'returned') NOT NULL DEFAULT 'issued',
    fine_amount INT NOT NULL DEFAULT 0,
    fine_status ENUM('none', 'unpaid', 'paid') NOT NULL DEFAULT 'none',
    fine_paid_date DATE NULL,
    CONSTRAINT fk_issues_book FOREIGN KEY (book_id) REFERENCES books(id)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_issues_student FOREIGN KEY (student_roll_no) REFERENCES students(roll_no)
        ON UPDATE CASCADE ON DELETE RESTRICT
);

-- 5. Student Book Requests Table
CREATE TABLE IF NOT EXISTS book_requests (
    id VARCHAR(20) PRIMARY KEY,
    book_id VARCHAR(20) NOT NULL,
    student_roll_no VARCHAR(30) NOT NULL,
    request_date DATE NOT NULL,
    status ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'pending',
    note VARCHAR(255) NULL,
    reviewed_date DATE NULL,
    CONSTRAINT fk_requests_book FOREIGN KEY (book_id) REFERENCES books(id)
        ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT fk_requests_student FOREIGN KEY (student_roll_no) REFERENCES students(roll_no)
        ON UPDATE CASCADE ON DELETE CASCADE
);

-- 6. Activity Audit Logs Table
CREATE TABLE IF NOT EXISTS activity_logs (
    id VARCHAR(30) PRIMARY KEY,
    created_at DATETIME NOT NULL,
    event_type VARCHAR(50) NOT NULL,
    message TEXT NOT NULL,
    actor VARCHAR(100) NOT NULL
);

-- ============================================================================
-- Sample Seed Data
-- ============================================================================

INSERT INTO categories (name) VALUES
('Software Engineering'),
('Database Systems'),
('Programming & Algorithms'),
('Artificial Intelligence'),
('Operating Systems & Networks'),
('Mathematics & Discrete Structures'),
('Pakistan & Islamic Studies');

INSERT INTO students (roll_no, name, department, semester, contact, email, joined_date) VALUES
('24-ST-072', 'Muhammad Hamza Tariq', 'Software Engineering Technology', '5th Semester', '+92 301 4458921', '24-st-072@ptut.edu.pk', '2024-09-12'),
('24-ST-015', 'Ayesha Siddiqui', 'Software Engineering Technology', '5th Semester', '+92 321 8841205', '24-st-015@ptut.edu.pk', '2024-09-10'),
('24-ST-038', 'Bilal Ahmed Khan', 'Software Engineering Technology', '5th Semester', '+92 333 9120456', '24-st-038@ptut.edu.pk', '2024-09-14'),
('24-ST-051', 'Fatima Zahra', 'Software Engineering Technology', '5th Semester', '+92 300 7732198', '24-st-051@ptut.edu.pk', '2024-09-15'),
('23-ST-104', 'Usman Ali Raza', 'Software Engineering Technology', '7th Semester', '+92 345 6623890', '23-st-104@ptut.edu.pk', '2023-09-18'),
('24-CS-019', 'Zainab Noor', 'Computer Science & IT', '5th Semester', '+92 312 5589012', '24-cs-019@ptut.edu.pk', '2024-09-20'),
('25-ST-009', 'Hassan Mahmood', 'Software Engineering Technology', '3rd Semester', '+92 304 3349182', '25-st-009@ptut.edu.pk', '2025-09-08');

INSERT INTO books (id, isbn, title, author, category_name, total_copies, available_copies, shelf_location, publisher, publication_year) VALUES
('BK-101', '978-0133943030', 'Software Engineering (10th Edition)', 'Ian Sommerville', 'Software Engineering', 5, 4, 'Rack SE-01', 'Pearson', 2016),
('BK-102', '978-0133970777', 'Fundamentals of Database Systems (7th Edition)', 'Ramez Elmasri & Shamkant B. Navathe', 'Database Systems', 4, 3, 'Rack DB-02', 'Pearson', 2016),
('BK-103', '978-0132350884', 'Clean Code: A Handbook of Agile Software Craftsmanship', 'Robert C. Martin', 'Software Engineering', 4, 4, 'Rack SE-04', 'Prentice Hall', 2008),
('BK-104', '978-0262046305', 'Introduction to Algorithms (CLRS, 4th Edition)', 'Thomas H. Cormen, Charles E. Leiserson', 'Programming & Algorithms', 3, 1, 'Rack PA-01', 'MIT Press', 2022),
('BK-105', '978-0134610993', 'Artificial Intelligence: A Modern Approach (4th Edition)', 'Stuart Russell & Peter Norvig', 'Artificial Intelligence', 2, 1, 'Rack AI-01', 'Pearson', 2020),
('BK-106', '978-1260247657', 'Database System Concepts (7th Edition)', 'Abraham Silberschatz & Henry F. Korth', 'Database Systems', 3, 3, 'Rack DB-05', 'McGraw-Hill', 2019),
('BK-107', '978-1119800361', 'Operating System Concepts (10th Edition)', 'Abraham Silberschatz, Peter B. Galvin', 'Operating Systems & Networks', 4, 3, 'Rack OS-02', 'Wiley', 2018),
('BK-108', '978-0133594140', 'Computer Networking: A Top-Down Approach (8th Edition)', 'James F. Kurose & Keith W. Ross', 'Operating Systems & Networks', 3, 3, 'Rack OS-06', 'Pearson', 2021),
('BK-109', '978-1259676512', 'Discrete Mathematics and Its Applications (8th Edition)', 'Kenneth H. Rosen', 'Mathematics & Discrete Structures', 2, 1, 'Rack MT-03', 'McGraw-Hill', 2019),
('BK-110', '978-0199402557', 'Pakistan: A Hard Country', 'Anatol Lieven', 'Pakistan & Islamic Studies', 3, 3, 'Rack PK-01', 'Oxford University Press', 2012),
('BK-111', '978-1492082798', 'Hands-On Machine Learning with Scikit-Learn, Keras & TensorFlow', 'Aurelien Geron', 'Artificial Intelligence', 1, 1, 'Rack AI-04', 'O Reilly Media', 2022),
('BK-112', '978-0135957059', 'The Pragmatic Programmer (20th Anniversary Edition)', 'David Thomas & Andrew Hunt', 'Programming & Algorithms', 3, 3, 'Rack PA-05', 'Addison-Wesley', 2019);

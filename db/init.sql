-- ============================================================
-- CanvasPlus Database Schema
-- init.sql — runs automatically on first Docker container start
-- Trimmed to only what the current pages and components actually use
-- ============================================================

CREATE DATABASE IF NOT EXISTS CanvasPlus;
USE CanvasPlus;

-- ============================================================
-- USERS
-- Used by: Header.jsx (studentName), Course.jsx (professor),
--          FeedbackPanel.jsx (grader), Inbox.jsx (sender)
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('student', 'teacher', 'admin') NOT NULL DEFAULT 'student',
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW() ON UPDATE NOW()
    );

-- ============================================================
-- USER PREFERENCES
-- Used by: Preferences.jsx
-- Toggles: accent_theme, warm_theme, dark_theme, dyslexia_font, high_contrast_ui
-- ============================================================
CREATE TABLE IF NOT EXISTS user_preferences (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    accent_color VARCHAR(7) DEFAULT '#FFFFFF',
    warm_theme BOOLEAN DEFAULT FALSE,
    dark_theme BOOLEAN DEFAULT FALSE,
    dyslexia_font BOOLEAN DEFAULT FALSE,
    high_contrast_ui BOOLEAN DEFAULT FALSE,
    updated_at TIMESTAMP DEFAULT NOW() ON UPDATE NOW(),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

-- ============================================================
-- NOTIFICATION PREFERENCES
-- Used by: Preferences.jsx
-- Toggles: weekly_digest
-- ============================================================
CREATE TABLE IF NOT EXISTS notification_preferences (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    weekly_digest BOOLEAN DEFAULT TRUE,
    updated_at TIMESTAMP DEFAULT NOW() ON UPDATE NOW(),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

-- ============================================================
-- COURSES
-- Used by: CourseGrid.jsx (name, code, professor, semester, gpa, completion)
--          Course.jsx (name, code, professor, semester)
--          Classes.jsx (name, professor, grade)
-- ============================================================
CREATE TABLE IF NOT EXISTS courses (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    course_code VARCHAR(50),
    semester VARCHAR(50),
    start_date DATE,
    end_date DATE,
    status ENUM('unpublished', 'active', 'completed', 'archived') DEFAULT 'unpublished',
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW() ON UPDATE NOW()
    );

-- ============================================================
-- ENROLLMENTS
-- Used by: CourseGrid.jsx and Course.jsx to resolve professor name,
--          and to scope assignments per student
-- ============================================================
CREATE TABLE IF NOT EXISTS enrollments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    course_id INT NOT NULL,
    role ENUM('student', 'teacher', 'ta') NOT NULL DEFAULT 'student',
    enrolled_at TIMESTAMP DEFAULT NOW(),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
    UNIQUE KEY unique_enrollment (user_id, course_id)
    );

-- ============================================================
-- ASSIGNMENTS
-- Used by: TodoPanel.jsx (title, courseCode, dueAt, points, icon, status)
--          ExamsPanel.jsx (name, course, date — filtered by assignment_type='exam')
--          MiniCalendar.jsx (dueAt grouping)
--          Calendar.jsx (dueAt agenda)
--          Course.jsx (open items list)
--          Classes.jsx (upcoming items per course)
-- ============================================================
CREATE TABLE IF NOT EXISTS assignments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    course_id INT NOT NULL,
    title VARCHAR(255) NOT NULL,
    points_possible DECIMAL(6,2) DEFAULT 0,
    due_at TIMESTAMP NULL,
    is_published BOOLEAN DEFAULT FALSE,
    assignment_type ENUM('assignment', 'quiz', 'exam', 'project') DEFAULT 'assignment',
    icon VARCHAR(10) DEFAULT '📝',
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW() ON UPDATE NOW(),
    FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
    );

-- ============================================================
-- SUBMISSIONS
-- Used by: FeedbackPanel.jsx (grader_comment, score, grade, updated_at)
--          TodoPanel.jsx — absence of a submission row = todo item
--          CourseGrid.jsx — score/points_possible used to compute gpa + completion
-- ============================================================
CREATE TABLE IF NOT EXISTS submissions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    assignment_id INT NOT NULL,
    user_id INT NOT NULL,
    score DECIMAL(6,2),
    grade VARCHAR(20),
    submitted_at TIMESTAMP NULL,
    graded_at TIMESTAMP NULL,
    late BOOLEAN DEFAULT FALSE,
    grader_id INT DEFAULT NULL,
    grader_comment TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW() ON UPDATE NOW(),
    FOREIGN KEY (assignment_id) REFERENCES assignments(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (grader_id) REFERENCES users(id) ON DELETE SET NULL
    );

-- ============================================================
-- DISCUSSIONS
-- Used by: Inbox.jsx (title, course, lastMessage preview, posted_at)
-- Note: parent_reply_id removed — threaded replies are Sprint 2
-- ============================================================
CREATE TABLE IF NOT EXISTS discussions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    course_id INT NOT NULL,
    author_id INT NOT NULL,
    title VARCHAR(255) NOT NULL,
    body TEXT,
    is_announcement BOOLEAN DEFAULT FALSE,
    posted_at TIMESTAMP DEFAULT NOW(),
    FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
    FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE CASCADE
    );

CREATE TABLE IF NOT EXISTS discussion_replies (
    id INT AUTO_INCREMENT PRIMARY KEY,
    discussion_id INT NOT NULL,
    author_id INT NOT NULL,
    body TEXT NOT NULL,
    posted_at TIMESTAMP DEFAULT NOW(),
    FOREIGN KEY (discussion_id) REFERENCES discussions(id) ON DELETE CASCADE,
    FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE CASCADE
    );

-- ============================================================
-- CONVERSATIONS & MESSAGES
-- Used by: Inbox.jsx (subject, lastMessage, updatedAt, is_read)
-- ============================================================
CREATE TABLE IF NOT EXISTS conversations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    subject VARCHAR(255),
    created_at TIMESTAMP DEFAULT NOW()
    );

CREATE TABLE IF NOT EXISTS conversation_participants (
    id INT AUTO_INCREMENT PRIMARY KEY,
    conversation_id INT NOT NULL,
    user_id INT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

CREATE TABLE IF NOT EXISTS messages (
    id INT AUTO_INCREMENT PRIMARY KEY,
    conversation_id INT NOT NULL,
    sender_id INT NOT NULL,
    body TEXT NOT NULL,
    sent_at TIMESTAMP DEFAULT NOW(),
    FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE,
    FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE
    );
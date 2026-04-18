-- ============================================================
-- CanvasPlus Mock Seed Data
-- ============================================================

USE CanvasPlus;

-- USERS
INSERT INTO users (id, first_name, last_name, email, password_hash, role) VALUES
(1, 'Alice',  'Morgan',  'alice.morgan@canvas.com',  '$2a$10$vLV80Tzw6tamViyFCOtH5OGltlIhX.aMVj76K5QnsMY9W9usMflFG', 'admin'),
(2, 'James',  'Hartley', 'james.hartley@canvas.com', '$2a$10$vLV80Tzw6tamViyFCOtH5OGltlIhX.aMVj76K5QnsMY9W9usMflFG', 'teacher'),
(3, 'Sofia',  'Reyes',   'sofia.reyes@canvas.com',   '$2a$10$vLV80Tzw6tamViyFCOtH5OGltlIhX.aMVj76K5QnsMY9W9usMflFG', 'teacher'),
(4, 'Ethan',  'Brooks',  'ethan.brooks@canvas.com',  '$2a$10$vLV80Tzw6tamViyFCOtH5OGltlIhX.aMVj76K5QnsMY9W9usMflFG', 'student'),
(5, 'Maya',   'Patel',   'maya.patel@canvas.com',    '$2a$10$vLV80Tzw6tamViyFCOtH5OGltlIhX.aMVj76K5QnsMY9W9usMflFG', 'student'),
(6, 'Jordan', 'Kim',     'jordan.kim@canvas.com',    '$2a$10$vLV80Tzw6tamViyFCOtH5OGltlIhX.aMVj76K5QnsMY9W9usMflFG', 'student'),
(7, 'Priya',  'Nair',    'priya.nair@canvas.com',    '$2a$10$vLV80Tzw6tamViyFCOtH5OGltlIhX.aMVj76K5QnsMY9W9usMflFG', 'student'),
(8, 'Carlos', 'Mendez',  'carlos.mendez@canvas.com', '$2a$10$vLV80Tzw6tamViyFCOtH5OGltlIhX.aMVj76K5QnsMY9W9usMflFG', 'student');

INSERT INTO users (first_name, last_name, email, password_hash, role) VALUES
('testfirstname', 'testlastname', 'test@wisc.edu', '$2a$10$ViEDeOfAEGwPGLxa/JZSVO7mJD/CHpr5KzxoOgM33bfd/n86TKLUy', 'student')
ON DUPLICATE KEY UPDATE
    first_name = VALUES(first_name),
    last_name = VALUES(last_name),
    password_hash = VALUES(password_hash),
    role = VALUES(role);

-- USER PREFERENCES
INSERT INTO user_preferences (user_id, dark_theme, warm_theme, dyslexia_font) VALUES
                                                                                    (1, FALSE, FALSE, FALSE),
                                                                                    (2, FALSE, FALSE, FALSE),
                                                                                    (3, TRUE,  FALSE, FALSE),
                                                                                    (4, FALSE, FALSE, FALSE),
                                                                                    (5, TRUE,  FALSE, FALSE),
                                                                                    (6, FALSE, FALSE, FALSE),
                                                                                    (7, FALSE, TRUE,  FALSE),
                                                                                    (8, FALSE, FALSE, TRUE);

INSERT INTO user_preferences (user_id, accent_color, dark_theme, warm_theme, dyslexia_font, high_contrast_ui)
SELECT u.id, '#C5050C', FALSE, TRUE, FALSE, FALSE
FROM users u
WHERE u.email = 'test@wisc.edu'
  AND NOT EXISTS (
      SELECT 1
      FROM user_preferences prefs
      WHERE prefs.user_id = u.id
  );

-- NOTIFICATION PREFERENCES
INSERT INTO notification_preferences (user_id, weekly_digest) VALUES
                                                                  (1, TRUE),
                                                                  (2, TRUE),
                                                                  (3, FALSE),
                                                                  (4, TRUE),
                                                                  (5, TRUE),
                                                                  (6, FALSE),
                                                                  (7, TRUE),
                                                                  (8, FALSE);

INSERT INTO notification_preferences (user_id, weekly_digest)
SELECT u.id, TRUE
FROM users u
WHERE u.email = 'test@wisc.edu'
  AND NOT EXISTS (
      SELECT 1
      FROM notification_preferences prefs
      WHERE prefs.user_id = u.id
  );

-- COURSES
INSERT INTO courses (id, name, course_code, semester, start_date, end_date, status) VALUES
                                                                                        (1, 'Introduction to Computer Science', 'CS101',   'Fall 2025', '2025-09-01', '2025-12-15', 'active'),
                                                                                        (2, 'Web Development Fundamentals',     'WEB202',  'Fall 2025', '2025-09-01', '2025-12-15', 'active'),
                                                                                        (3, 'Database Design',                  'DB301',   'Fall 2025', '2025-09-01', '2025-12-15', 'active'),
                                                                                        (4, 'Discrete Mathematics',             'MATH150', 'Fall 2025', '2025-09-01', '2025-12-15', 'active');

-- ENROLLMENTS
INSERT INTO enrollments (user_id, course_id, role) VALUES
                                                       -- Teachers
                                                       (2, 1, 'teacher'), (2, 2, 'teacher'),
                                                       (3, 3, 'teacher'), (3, 4, 'teacher'),
                                                       -- Ethan: CS101, WEB202, DB301
                                                       (4, 1, 'student'), (4, 2, 'student'), (4, 3, 'student'),
                                                       -- Maya: CS101, WEB202, MATH150
                                                       (5, 1, 'student'), (5, 2, 'student'), (5, 4, 'student'),
                                                       -- Jordan: WEB202, DB301, MATH150
                                                       (6, 2, 'student'), (6, 3, 'student'), (6, 4, 'student'),
                                                       -- Priya: CS101, MATH150
                                                       (7, 1, 'student'), (7, 4, 'student'),
                                                       -- Carlos: CS101, WEB202, DB301
                                                       (8, 1, 'student'), (8, 2, 'student'), (8, 3, 'student');

INSERT INTO enrollments (user_id, course_id, role) VALUES
                                                       ((SELECT id FROM users WHERE email = 'test@wisc.edu'), 1, 'student'),
                                                       ((SELECT id FROM users WHERE email = 'test@wisc.edu'), 2, 'student'),
                                                       ((SELECT id FROM users WHERE email = 'test@wisc.edu'), 3, 'student')
ON DUPLICATE KEY UPDATE
    role = VALUES(role);

-- ASSIGNMENTS
INSERT INTO assignments (id, course_id, title, points_possible, due_at, is_published, assignment_type, icon) VALUES
                                                                                                                 -- CS101
                                                                                                                 (1,  1, 'Syllabus Acknowledgement',   10,  '2025-09-05 23:59:00', TRUE, 'assignment', '📋'),
                                                                                                                 (2,  1, 'Hello World Lab',            50,  '2025-09-08 23:59:00', TRUE, 'assignment', '💻'),
                                                                                                                 (3,  1, 'Variables & Types Exercise', 75,  '2025-09-15 23:59:00', TRUE, 'assignment', '📝'),
                                                                                                                 (4,  1, 'If/Else Practice',           100, '2025-09-22 23:59:00', TRUE, 'assignment', '📝'),
                                                                                                                 (5,  1, 'Functions Assignment',       100, '2025-09-29 23:59:00', TRUE, 'assignment', '📝'),
                                                                                                                 (6,  1, 'CS101 Midterm Exam',         200, '2025-10-10 10:00:00', TRUE, 'exam',       '🧪'),

                                                                                                                 -- WEB202
                                                                                                                 (7,  2, 'HTML Portfolio Page',        100, '2025-09-12 23:59:00', TRUE, 'assignment', '🌐'),
                                                                                                                 (8,  2, 'CSS Styling Challenge',      100, '2025-09-22 23:59:00', TRUE, 'assignment', '🎨'),
                                                                                                                 (9,  2, 'JavaScript Calculator',      150, '2025-10-05 23:59:00', TRUE, 'assignment', '💻'),
                                                                                                                 (10, 2, 'Project 1 - Landing Page',   200, '2025-10-20 23:59:00', TRUE, 'project',    '🚀'),
                                                                                                                 (11, 2, 'WEB202 Midterm Quiz',        100, '2025-10-08 14:00:00', TRUE, 'exam',       '🧪'),

                                                                                                                 -- DB301
                                                                                                                 (12, 3, 'ER Diagram Assignment',      100, '2025-09-10 23:59:00', TRUE, 'assignment', '📊'),
                                                                                                                 (13, 3, 'SQL Queries Lab 1',          100, '2025-09-19 23:59:00', TRUE, 'assignment', '🗄️'),
                                                                                                                 (14, 3, 'SQL Queries Lab 2',          100, '2025-09-26 23:59:00', TRUE, 'assignment', '🗄️'),
                                                                                                                 (15, 3, 'Normalization Worksheet',    100, '2025-10-03 23:59:00', TRUE, 'assignment', '📝'),
                                                                                                                 (16, 3, 'DB301 Final Exam',           200, '2025-12-11 09:00:00', TRUE, 'exam',       '🧪'),

                                                                                                                 -- MATH150
                                                                                                                 (17, 4, 'Logic Problem Set 1',        50,  '2025-09-09 23:59:00', TRUE, 'assignment', '📐'),
                                                                                                                 (18, 4, 'Logic Problem Set 2',        50,  '2025-09-16 23:59:00', TRUE, 'assignment', '📐'),
                                                                                                                 (19, 4, 'Set Theory Problem Set',     75,  '2025-09-26 23:59:00', TRUE, 'assignment', '📐'),
                                                                                                                 (20, 4, 'MATH150 Midterm',            150, '2025-10-09 13:00:00', TRUE, 'exam',       '🧪');

-- SUBMISSIONS
INSERT INTO submissions (assignment_id, user_id, score, grade, submitted_at, graded_at, late, grader_id, grader_comment) VALUES
                                                                                                                             -- Ethan (user 4) — CS101
                                                                                                                             (1, 4, 10,  '100%', '2025-09-04 14:00:00', '2025-09-05 09:00:00', FALSE, 2, 'Great, thanks!'),
                                                                                                                             (2, 4, 47,  '94%',  '2025-09-07 20:00:00', '2025-09-09 10:00:00', FALSE, 2, 'Nice work, clean code.'),
                                                                                                                             (3, 4, 70,  '93%',  '2025-09-14 22:00:00', '2025-09-16 11:00:00', FALSE, 2, 'Good understanding of types.'),
                                                                                                                             (4, 4, 88,  '88%',  '2025-09-21 21:00:00', '2025-09-23 08:00:00', FALSE, 2, 'Watch edge cases.'),
                                                                                                                             -- Ethan — WEB202
                                                                                                                             (7, 4, 92,  '92%',  '2025-09-11 21:00:00', '2025-09-13 10:00:00', FALSE, 2, 'Clean HTML structure.'),
                                                                                                                             (8, 4, 88,  '88%',  '2025-09-21 22:00:00', '2025-09-23 09:00:00', FALSE, 2, 'Good responsiveness.'),
                                                                                                                             -- Ethan — DB301
                                                                                                                             (12, 4, 90, 'A-',   '2025-09-09 20:00:00', '2025-09-11 10:00:00', FALSE, 3, 'Good ER diagram, missing one relationship.'),
                                                                                                                             (13, 4, 95, 'A',    '2025-09-18 21:00:00', '2025-09-20 09:00:00', FALSE, 3, 'Excellent SQL queries.'),

                                                                                                                             -- Maya (user 5) — CS101
                                                                                                                             (1, 5, 10,  '100%', '2025-09-03 11:00:00', '2025-09-05 09:00:00', FALSE, 2, 'Perfect.'),
                                                                                                                             (2, 5, 50,  '100%', '2025-09-06 18:00:00', '2025-09-09 10:00:00', FALSE, 2, 'Excellent work!'),
                                                                                                                             (3, 5, 72,  '96%',  '2025-09-13 16:00:00', '2025-09-16 11:00:00', FALSE, 2, 'Outstanding.'),
                                                                                                                             (4, 5, 95,  '95%',  '2025-09-20 19:00:00', '2025-09-23 08:00:00', FALSE, 2, 'Very strong submission.'),
                                                                                                                             -- Maya — WEB202
                                                                                                                             (7, 5, 100, '100%', '2025-09-10 15:00:00', '2025-09-13 10:00:00', FALSE, 2, 'Perfect portfolio page!'),
                                                                                                                             (8, 5, 98,  '98%',  '2025-09-20 14:00:00', '2025-09-23 09:00:00', FALSE, 2, 'Beautiful design.'),
                                                                                                                             -- Maya — MATH150
                                                                                                                             (17, 5, 48, '96%',  '2025-09-08 20:00:00', '2025-09-10 09:00:00', FALSE, 3, 'Strong logic skills.'),
                                                                                                                             (18, 5, 45, '90%',  '2025-09-15 21:00:00', '2025-09-17 09:00:00', FALSE, 3, 'Good work.'),

                                                                                                                             -- Jordan (user 6) — WEB202
                                                                                                                             (7, 6, 85,  '85%',  '2025-09-12 20:00:00', '2025-09-13 10:00:00', FALSE, 2, 'Needs semantic HTML.'),
                                                                                                                             (8, 6, 79,  '79%',  '2025-09-23 01:00:00', '2025-09-24 09:00:00', TRUE,  2, 'Late penalty applied.'),
                                                                                                                             -- Jordan — DB301
                                                                                                                             (12, 6, 78, 'C+',   '2025-09-10 18:00:00', '2025-09-11 10:00:00', FALSE, 3, 'ER diagram needs revision.'),
                                                                                                                             (13, 6, 85, 'B',    '2025-09-19 17:00:00', '2025-09-20 09:00:00', FALSE, 3, 'Good queries overall.'),
                                                                                                                             -- Jordan — MATH150
                                                                                                                             (17, 6, 40, '80%',  '2025-09-09 19:00:00', '2025-09-10 09:00:00', FALSE, 3, 'Some errors in proofs.'),
                                                                                                                             (18, 6, 38, '76%',  '2025-09-16 20:00:00', '2025-09-17 09:00:00', FALSE, 3, 'Review proof techniques.'),

                                                                                                                             -- Priya (user 7) — CS101 (has a late submission)
                                                                                                                             (1, 7, 10,  '100%', '2025-09-05 23:30:00', '2025-09-06 09:00:00', FALSE, 2, 'Just made it!'),
                                                                                                                             (2, 7, 40,  '80%',  '2025-09-10 12:00:00', '2025-09-11 10:00:00', TRUE,  2, 'Late submission.'),
                                                                                                                             (3, 7, 60,  '80%',  '2025-09-15 23:59:00', '2025-09-17 09:00:00', FALSE, 2, 'Decent work.'),
                                                                                                                             -- Priya — MATH150
                                                                                                                             (17, 7, 44, '88%',  '2025-09-08 18:00:00', '2025-09-10 09:00:00', FALSE, 3, 'Good effort.'),
                                                                                                                             (18, 7, 42, '84%',  '2025-09-15 17:00:00', '2025-09-17 09:00:00', FALSE, 3, 'Improving nicely.'),

                                                                                                                             -- Carlos (user 8) — CS101
                                                                                                                             (1, 8, 10,  '100%', '2025-09-04 10:00:00', '2025-09-05 09:00:00', FALSE, 2, 'Good.'),
                                                                                                                             (2, 8, 45,  '90%',  '2025-09-08 17:00:00', '2025-09-09 10:00:00', FALSE, 2, 'Well done.'),
                                                                                                                             (3, 8, 65,  '87%',  '2025-09-15 20:00:00', '2025-09-16 11:00:00', FALSE, 2, 'Solid effort.'),
                                                                                                                             -- Carlos — DB301
                                                                                                                             (12, 8, 88, 'B+',   '2025-09-09 14:00:00', '2025-09-11 10:00:00', FALSE, 3, 'Solid diagram.'),
                                                                                                                             (13, 8, 92, 'A-',   '2025-09-18 16:00:00', '2025-09-20 09:00:00', FALSE, 3, 'Nice clean queries.');

INSERT INTO submissions (assignment_id, user_id, score, grade, submitted_at, graded_at, late, grader_id, grader_comment)
SELECT 2, u.id, 45, '90%', '2025-09-08 21:15:00', '2025-09-09 10:00:00', FALSE, 2, 'Good structure. Watch naming consistency.'
FROM users u
WHERE u.email = 'test@wisc.edu'
  AND NOT EXISTS (
      SELECT 1 FROM submissions s WHERE s.assignment_id = 2 AND s.user_id = u.id
  )
UNION ALL
SELECT 3, u.id, 68, '90.67%', '2025-09-14 19:40:00', '2025-09-16 11:00:00', FALSE, 2, 'Nice progress. Add a little more detail in your explanations.'
FROM users u
WHERE u.email = 'test@wisc.edu'
  AND NOT EXISTS (
      SELECT 1 FROM submissions s WHERE s.assignment_id = 3 AND s.user_id = u.id
  )
UNION ALL
SELECT 7, u.id, 94, '94%', '2025-09-11 18:20:00', '2025-09-13 10:00:00', FALSE, 2, 'Strong semantic HTML and thoughtful layout choices.'
FROM users u
WHERE u.email = 'test@wisc.edu'
  AND NOT EXISTS (
      SELECT 1 FROM submissions s WHERE s.assignment_id = 7 AND s.user_id = u.id
  )
UNION ALL
SELECT 8, u.id, 91, '91%', '2025-09-21 20:10:00', '2025-09-23 09:00:00', FALSE, 2, 'Responsive behavior looks solid on mobile.'
FROM users u
WHERE u.email = 'test@wisc.edu'
  AND NOT EXISTS (
      SELECT 1 FROM submissions s WHERE s.assignment_id = 8 AND s.user_id = u.id
  )
UNION ALL
SELECT 12, u.id, 87, 'B+', '2025-09-10 17:45:00', '2025-09-11 10:00:00', FALSE, 3, 'Clear ER diagram. Cardinality notes could be tighter.'
FROM users u
WHERE u.email = 'test@wisc.edu'
  AND NOT EXISTS (
      SELECT 1 FROM submissions s WHERE s.assignment_id = 12 AND s.user_id = u.id
  )
UNION ALL
SELECT 13, u.id, 93, 'A-', '2025-09-19 18:30:00', '2025-09-20 09:00:00', FALSE, 3, 'Nice use of joins and filtering.'
FROM users u
WHERE u.email = 'test@wisc.edu'
  AND NOT EXISTS (
      SELECT 1 FROM submissions s WHERE s.assignment_id = 13 AND s.user_id = u.id
  );

-- DISCUSSIONS
INSERT INTO discussions (id, course_id, author_id, title, body, is_announcement) VALUES
                                                                                     (1, 1, 2, 'Welcome to CS101!',
                                                                                      'Welcome everyone! Please introduce yourself.', FALSE),
                                                                                     (2, 1, 2, 'Office Hours This Semester',
                                                                                      'My office hours are Tuesdays and Thursdays 2-4pm in Room 305.', TRUE),
                                                                                     (3, 2, 2, 'Welcome to WEB202!',
                                                                                      'Excited to have you all. Post your GitHub username below.', FALSE),
                                                                                     (4, 2, 2, 'Reminder: Project 1 Due Next Week',
                                                                                      'Project 1 is due October 20th. Start early!', TRUE),
                                                                                     (5, 3, 3, 'Welcome to DB301!',
                                                                                      'Database design is one of the most practical skills in tech.', FALSE),
                                                                                     (6, 4, 3, 'Midterm Review Session',
                                                                                      'Review session October 8th at 5pm in Room 210.', TRUE);

INSERT INTO discussion_replies (discussion_id, author_id, body) VALUES
                                                                    (1, 4, 'Hi! I am Ethan, CS junior. Excited to learn Python!'),
                                                                    (1, 5, 'Hey! I am Maya. I love building websites in my free time.'),
                                                                    (1, 7, 'Hi! I am Priya, first year. I taught myself HTML at 14!'),
                                                                    (1, 8, 'What is up everyone! I am Carlos, transfer student.'),
                                                                    (3, 5, 'Maya Patel — github.com/mayapatel'),
                                                                    (3, 4, 'Ethan Brooks — github.com/ethanbrooks'),
                                                                    (3, 6, 'Jordan Kim — github.com/jordankim'),
                                                                    (5, 4, 'Really enjoying this course so far, Dr. Reyes!'),
                                                                    (5, 8, 'The ER diagram assignment was challenging but helpful.');

-- CONVERSATIONS & MESSAGES
INSERT INTO conversations (id, course_id, subject) VALUES
                                                        (1, 1, 'Question about Hello World Lab'),
                                                        (2, 2, 'Midterm grade concern'),
                                                        (3, 2, 'Project 1 clarification');

INSERT INTO conversations (id, course_id, subject) VALUES
                                                        (4, 1, 'Clarification on the If/Else practice assignment'),
                                                        (5, 3, 'Checking in about the database project topic')
ON DUPLICATE KEY UPDATE
    course_id = VALUES(course_id),
    subject = VALUES(subject);

INSERT INTO conversation_participants (conversation_id, user_id, is_read) VALUES
                                                                              (1, 4, TRUE),  (1, 2, TRUE),
                                                                              (2, 6, TRUE),  (2, 2, FALSE),
                                                                              (3, 5, TRUE),  (3, 2, TRUE);

INSERT INTO conversation_participants (conversation_id, user_id, is_read)
SELECT 4, u.id, FALSE
FROM users u
WHERE u.email = 'test@wisc.edu'
  AND NOT EXISTS (
      SELECT 1 FROM conversation_participants cp
      WHERE cp.conversation_id = 4 AND cp.user_id = u.id
  );

INSERT INTO conversation_participants (conversation_id, user_id, is_read)
SELECT 4, 2, TRUE
WHERE NOT EXISTS (
    SELECT 1 FROM conversation_participants cp
    WHERE cp.conversation_id = 4 AND cp.user_id = 2
);

INSERT INTO conversation_participants (conversation_id, user_id, is_read)
SELECT 5, u.id, TRUE
FROM users u
WHERE u.email = 'test@wisc.edu'
  AND NOT EXISTS (
      SELECT 1 FROM conversation_participants cp
      WHERE cp.conversation_id = 5 AND cp.user_id = u.id
  );

INSERT INTO conversation_participants (conversation_id, user_id, is_read)
SELECT 5, 3, TRUE
WHERE NOT EXISTS (
    SELECT 1 FROM conversation_participants cp
    WHERE cp.conversation_id = 5 AND cp.user_id = 3
);

INSERT INTO messages (conversation_id, sender_id, body, sent_at) VALUES
                                                                     (1, 4, 'Hi Dr. Hartley, I submitted the Hello World lab but I am not sure if I did the file upload correctly. Can you confirm?', '2025-09-08 15:30:00'),
                                                                     (1, 2, 'Hi Ethan! Yes I can see your submission. It looks great — nice clean code. You are all set!',                           '2025-09-08 16:45:00'),
                                                                     (1, 4, 'Thank you so much, that is a relief!',                                                                                  '2025-09-08 17:00:00'),

                                                                     (2, 6, 'Hi Dr. Hartley, I wanted to ask about my midterm grade. I felt I answered question 3 correctly but lost points.',       '2025-10-12 10:00:00'),
                                                                     (2, 2, 'Hi Jordan, of course! Come by office hours on Thursday and we can go over it together.',                                '2025-10-12 11:30:00'),

                                                                     (3, 5, 'Hi, for Project 1 are we allowed to use CSS frameworks like Bootstrap or do we need to write all CSS from scratch?',    '2025-10-01 09:00:00'),
                                                                     (3, 2, 'Great question Maya! For Project 1, please write your own CSS — no frameworks. Practice the fundamentals.',             '2025-10-01 10:15:00'),
                                                                     (3, 5, 'Got it, thank you!',                                                                                                         '2025-10-01 10:30:00');

INSERT INTO messages (id, conversation_id, sender_id, body, sent_at) VALUES
                                                                           (9, 4, (SELECT id FROM users WHERE email = 'test@wisc.edu'), 'Hi Dr. Hartley, I wanted to double-check whether we should include a short reflection with the If/Else practice assignment submission.', '2025-09-22 08:10:00'),
                                                                           (10, 4, 2, 'Yes please — a brief reflection is perfect. I also left a quick note on your last submission with an example of the level of detail I am looking for.', '2025-09-22 09:05:00'),
                                                                           (11, 5, (SELECT id FROM users WHERE email = 'test@wisc.edu'), 'Hi Dr. Reyes, I am thinking about doing the database project on campus event scheduling. Does that sound focused enough for the proposal?', '2025-09-24 14:20:00'),
                                                                           (12, 5, 3, 'That is a strong topic. If you include users, locations, and recurring events in your schema, it will give you enough complexity to show normalization decisions.', '2025-09-24 16:00:00'),
                                                                           (13, 5, (SELECT id FROM users WHERE email = 'test@wisc.edu'), 'Perfect, thank you! I will sketch the entities tonight and bring questions to office hours if I get stuck.', '2025-09-24 16:18:00')
ON DUPLICATE KEY UPDATE
    conversation_id = VALUES(conversation_id),
    sender_id = VALUES(sender_id),
    body = VALUES(body),
    sent_at = VALUES(sent_at);

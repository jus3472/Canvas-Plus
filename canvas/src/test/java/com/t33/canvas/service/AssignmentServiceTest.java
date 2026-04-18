package com.t33.canvas.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.Mockito.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.web.server.ResponseStatusException;

import com.t33.canvas.dto.AssignmentDTO;
import com.t33.canvas.dto.Role;
import com.t33.canvas.model.Assignment;
import com.t33.canvas.model.Course;
import com.t33.canvas.model.Submission;
import com.t33.canvas.model.User;
import com.t33.canvas.repository.AssignmentRepo;
import com.t33.canvas.repository.SubmissionRepo;
import com.t33.canvas.repository.UserRepo;

/**
 * Unit tests for AssignmentService.
 *
 * Uses Mockito to mock all repositories so these tests run without
 * a real database. Tests cover assignment fetching, submission mapping,
 * grade display, and error handling.
 */
@ExtendWith(MockitoExtension.class)
class AssignmentServiceTest {

    @Mock private AssignmentRepo assignmentRepo;
    @Mock private SubmissionRepo submissionRepo;
    @Mock private UserRepo userRepo;

    @InjectMocks
    private AssignmentService assignmentService;

    private User student;
    private Course course;
    private Assignment assignment1;
    private Assignment assignment2;
    private Submission submission1;

    @BeforeEach
    void setUp() {
        student = User.builder()
                .id(4)
                .firstName("Ethan")
                .lastName("Brooks")
                .email("ethan.brooks@canvas.com")
                .password("encoded")
                .role(Role.student)
                .build();

        course = new Course();
        course.setId(1);
        course.setName("Introduction to Computer Science");
        course.setCourseCode("CS101");
        course.setSemester("Fall 2025");

        assignment1 = new Assignment();
        assignment1.setId(1);
        assignment1.setCourse(course);
        assignment1.setTitle("Hello World Lab");
        assignment1.setPointsPossible(50.0);
        assignment1.setDueAt(LocalDateTime.of(2025, 9, 8, 23, 59));
        assignment1.setIsPublished(true);
        assignment1.setAssignmentType("assignment");
        assignment1.setIcon("💻");

        assignment2 = new Assignment();
        assignment2.setId(2);
        assignment2.setCourse(course);
        assignment2.setTitle("CS101 Midterm Exam");
        assignment2.setPointsPossible(200.0);
        assignment2.setDueAt(LocalDateTime.of(2025, 10, 10, 10, 0));
        assignment2.setIsPublished(true);
        assignment2.setAssignmentType("exam");
        assignment2.setIcon("🧪");

        submission1 = new Submission();
        submission1.setId(1);
        submission1.setAssignment(assignment1);
        submission1.setUser(student);
        submission1.setScore(47.0);
        submission1.setGrade("94%");
        submission1.setGraderComment("Nice work, clean code.");
        submission1.setLate(false);
    }

    // ── getAssignments ────────────────────────────────────────────────────────

    /**
     * When assignments exist for a course, getAssignments should return
     * a DTO list with correct title, points, and due date fields.
     */
    @Test
    void getAssignments_returnsAssignmentsForCourse() {
        when(userRepo.findByEmail("ethan.brooks@canvas.com")).thenReturn(Optional.of(student));
        when(assignmentRepo.findByCourseId(1)).thenReturn(List.of(assignment1));
        when(submissionRepo.findByUserIdAndCourseId(4, 1)).thenReturn(List.of());

        List<AssignmentDTO> result = assignmentService.getAssignments("ethan.brooks@canvas.com", 1);

        assertEquals(1, result.size());
        assertEquals("Hello World Lab", result.get(0).title());
        assertEquals(50.0, result.get(0).pointsPossible(), 0.01);
        assertEquals("assignment", result.get(0).assignmentType());
    }

    /**
     * When no assignments exist for a course, getAssignments should
     * return an empty list.
     */
    @Test
    void getAssignments_returnsEmptyList_whenNoneExist() {
        when(userRepo.findByEmail("ethan.brooks@canvas.com")).thenReturn(Optional.of(student));
        when(assignmentRepo.findByCourseId(1)).thenReturn(List.of());
        when(submissionRepo.findByUserIdAndCourseId(4, 1)).thenReturn(List.of());

        List<AssignmentDTO> result = assignmentService.getAssignments("ethan.brooks@canvas.com", 1);

        assertTrue(result.isEmpty());
    }

    /**
     * When a submission exists for an assignment, the grade and score
     * should be included in the DTO.
     */
    @Test
    void getAssignments_includesGrade_whenSubmissionExists() {
        when(userRepo.findByEmail("ethan.brooks@canvas.com")).thenReturn(Optional.of(student));
        when(assignmentRepo.findByCourseId(1)).thenReturn(List.of(assignment1));
        when(submissionRepo.findByUserIdAndCourseId(4, 1)).thenReturn(List.of(submission1));

        List<AssignmentDTO> result = assignmentService.getAssignments("ethan.brooks@canvas.com", 1);

        assertEquals("94%", result.get(0).grade());
        assertEquals(47.0, result.get(0).score(), 0.01);
        assertEquals("Nice work, clean code.", result.get(0).graderComment());
    }

    /**
     * When no submission exists for an assignment, the grade, score,
     * and graderComment fields should all be null.
     */
    @Test
    void getAssignments_nullGrade_whenNoSubmission() {
        when(userRepo.findByEmail("ethan.brooks@canvas.com")).thenReturn(Optional.of(student));
        when(assignmentRepo.findByCourseId(1)).thenReturn(List.of(assignment1));
        when(submissionRepo.findByUserIdAndCourseId(4, 1)).thenReturn(List.of());

        List<AssignmentDTO> result = assignmentService.getAssignments("ethan.brooks@canvas.com", 1);

        assertNull(result.get(0).grade());
        assertNull(result.get(0).score());
        assertNull(result.get(0).graderComment());
    }

    /**
     * When the assignment has no icon set, the icon field should
     * fall back to the default emoji.
     */
    @Test
    void getAssignments_defaultsIcon_whenNoneSet() {
        assignment1.setIcon(null);

        when(userRepo.findByEmail("ethan.brooks@canvas.com")).thenReturn(Optional.of(student));
        when(assignmentRepo.findByCourseId(1)).thenReturn(List.of(assignment1));
        when(submissionRepo.findByUserIdAndCourseId(4, 1)).thenReturn(List.of());

        List<AssignmentDTO> result = assignmentService.getAssignments("ethan.brooks@canvas.com", 1);

        assertNotNull(result.get(0).icon());
        assertFalse(result.get(0).icon().isBlank());
    }

    /**
     * Multiple assignments should all be returned with correct data.
     */
    @Test
    void getAssignments_returnsMultipleAssignments() {
        when(userRepo.findByEmail("ethan.brooks@canvas.com")).thenReturn(Optional.of(student));
        when(assignmentRepo.findByCourseId(1)).thenReturn(List.of(assignment1, assignment2));
        when(submissionRepo.findByUserIdAndCourseId(4, 1)).thenReturn(List.of());

        List<AssignmentDTO> result = assignmentService.getAssignments("ethan.brooks@canvas.com", 1);

        assertEquals(2, result.size());
    }

    /**
     * The due date should be formatted as an ISO string in the DTO.
     */
    @Test
    void getAssignments_formatsDueDate() {
        when(userRepo.findByEmail("ethan.brooks@canvas.com")).thenReturn(Optional.of(student));
        when(assignmentRepo.findByCourseId(1)).thenReturn(List.of(assignment1));
        when(submissionRepo.findByUserIdAndCourseId(4, 1)).thenReturn(List.of());

        List<AssignmentDTO> result = assignmentService.getAssignments("ethan.brooks@canvas.com", 1);

        assertEquals("2025-09-08T23:59:00", result.get(0).dueAt());
    }

    /**
     * When the user email does not match any user in the DB,
     * getAssignments should throw a 404 ResponseStatusException.
     */
    @Test
    void getAssignments_throws404_whenUserNotFound() {
        when(userRepo.findByEmail("ghost@canvas.com")).thenReturn(Optional.empty());

        ResponseStatusException ex = assertThrows(
                ResponseStatusException.class,
                () -> assignmentService.getAssignments("ghost@canvas.com", 1)
        );

        assertEquals(404, ex.getStatusCode().value());
    }
}

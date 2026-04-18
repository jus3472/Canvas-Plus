package com.t33.canvas.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.Mockito.*;

import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.web.server.ResponseStatusException;

import com.t33.canvas.dto.CourseDTO;
import com.t33.canvas.dto.Role;
import com.t33.canvas.model.Course;
import com.t33.canvas.model.Enrollment;
import com.t33.canvas.model.User;
import com.t33.canvas.repository.CourseRepo;
import com.t33.canvas.repository.EnrollmentRepo;
import com.t33.canvas.repository.SubmissionRepo;
import com.t33.canvas.repository.UserRepo;

/**
 * Unit tests for CourseService.
 *
 * Uses Mockito to mock all repositories so these tests run without
 * a real database. Tests cover course fetching, teacher name resolution,
 * grade calculation, and error handling.
 */
@ExtendWith(MockitoExtension.class)
class CourseServiceTest {

    @Mock private CourseRepo courseRepo;
    @Mock private EnrollmentRepo enrollmentRepo;
    @Mock private SubmissionRepo submissionRepo;
    @Mock private UserRepo userRepo;

    @InjectMocks
    private CourseService courseService;

    private User student;
    private User teacher;
    private Course course1;
    private Course course2;
    private Enrollment teacherEnrollment;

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

        teacher = User.builder()
                .id(2)
                .firstName("James")
                .lastName("Hartley")
                .email("james.hartley@canvas.com")
                .password("encoded")
                .role(Role.teacher)
                .build();

        course1 = new Course();
        course1.setId(1);
        course1.setName("Introduction to Computer Science");
        course1.setCourseCode("CS101");
        course1.setSemester("Fall 2025");

        course2 = new Course();
        course2.setId(2);
        course2.setName("Web Development Fundamentals");
        course2.setCourseCode("WEB202");
        course2.setSemester("Fall 2025");

        teacherEnrollment = new Enrollment();
        teacherEnrollment.setId(1);
        teacherEnrollment.setUser(teacher);
        teacherEnrollment.setCourse(course1);
        teacherEnrollment.setRole("teacher");
    }

    // ── getCourses ────────────────────────────────────────────────────────────

    /**
     * When a user is enrolled in courses, getCourses should return
     * a DTO list with correct name, code, and semester fields.
     */
    @Test
    void getCourses_returnsCoursesForUser() {
        when(userRepo.findByEmail("ethan.brooks@canvas.com")).thenReturn(Optional.of(student));
        when(courseRepo.findCoursesByUserEmail("ethan.brooks@canvas.com")).thenReturn(List.of(course1));
        when(enrollmentRepo.findTeachersByCourseIds(anyList())).thenReturn(List.of(teacherEnrollment));
        when(submissionRepo.findAverageGradeByCourseIds(any(), anyList())).thenReturn(List.of());

        List<CourseDTO> result = courseService.getCourses("ethan.brooks@canvas.com");

        assertEquals(1, result.size());
        assertEquals("Introduction to Computer Science", result.get(0).name());
        assertEquals("CS101", result.get(0).code());
        assertEquals("Fall 2025", result.get(0).semester());
    }

    /**
     * When no courses are found, getCourses should return an empty list.
     */
    @Test
    void getCourses_returnsEmptyList_whenNoEnrollments() {
        when(userRepo.findByEmail("ethan.brooks@canvas.com")).thenReturn(Optional.of(student));
        when(courseRepo.findCoursesByUserEmail("ethan.brooks@canvas.com")).thenReturn(List.of());
        when(enrollmentRepo.findTeachersByCourseIds(anyList())).thenReturn(List.of());
        when(submissionRepo.findAverageGradeByCourseIds(any(), anyList())).thenReturn(List.of());

        List<CourseDTO> result = courseService.getCourses("ethan.brooks@canvas.com");

        assertTrue(result.isEmpty());
    }

    /**
     * Teacher name should be resolved from the enrollment record
     * and included in the DTO.
     */
    @Test
    void getCourses_resolvesTeacherName() {
        when(userRepo.findByEmail("ethan.brooks@canvas.com")).thenReturn(Optional.of(student));
        when(courseRepo.findCoursesByUserEmail("ethan.brooks@canvas.com")).thenReturn(List.of(course1));
        when(enrollmentRepo.findTeachersByCourseIds(anyList())).thenReturn(List.of(teacherEnrollment));
        when(submissionRepo.findAverageGradeByCourseIds(any(), anyList())).thenReturn(List.of());

        List<CourseDTO> result = courseService.getCourses("ethan.brooks@canvas.com");

        assertEquals("James Hartley", result.get(0).professor());
    }

    /**
     * When no teacher enrollment exists for a course,
     * the professor field should fall back to "TBA".
     */
    @Test
    void getCourses_fallsBackToTBA_whenNoTeacher() {
        when(userRepo.findByEmail("ethan.brooks@canvas.com")).thenReturn(Optional.of(student));
        when(courseRepo.findCoursesByUserEmail("ethan.brooks@canvas.com")).thenReturn(List.of(course1));
        when(enrollmentRepo.findTeachersByCourseIds(anyList())).thenReturn(List.of());
        when(submissionRepo.findAverageGradeByCourseIds(any(), anyList())).thenReturn(List.of());

        List<CourseDTO> result = courseService.getCourses("ethan.brooks@canvas.com");

        assertEquals("TBA", result.get(0).professor());
    }

    /**
     * When submission data is available, the grade should be calculated
     * from the average score and included in the DTO.
     */
    @Test
    void getCourses_includesGrade_whenSubmissionsExist() {
        Object[] gradeRow = new Object[]{1, 92.5};

        when(userRepo.findByEmail("ethan.brooks@canvas.com")).thenReturn(Optional.of(student));
        when(courseRepo.findCoursesByUserEmail("ethan.brooks@canvas.com")).thenReturn(List.of(course1));
        when(enrollmentRepo.findTeachersByCourseIds(anyList())).thenReturn(List.of(teacherEnrollment));
        when(submissionRepo.findAverageGradeByCourseIds(any(), anyList())).thenReturn(List.<Object[]>of(gradeRow));
        List<CourseDTO> result = courseService.getCourses("ethan.brooks@canvas.com");

        assertEquals(92.5, result.get(0).grade(), 0.01);
    }

    /**
     * When no submissions exist, the grade should default to 0.0.
     */
    @Test
    void getCourses_defaultsGradeToZero_whenNoSubmissions() {
        when(userRepo.findByEmail("ethan.brooks@canvas.com")).thenReturn(Optional.of(student));
        when(courseRepo.findCoursesByUserEmail("ethan.brooks@canvas.com")).thenReturn(List.of(course1));
        when(enrollmentRepo.findTeachersByCourseIds(anyList())).thenReturn(List.of());
        when(submissionRepo.findAverageGradeByCourseIds(any(), anyList())).thenReturn(List.of());

        List<CourseDTO> result = courseService.getCourses("ethan.brooks@canvas.com");

        assertEquals(0.0, result.get(0).grade(), 0.01);
    }

    /**
     * Multiple courses should all be returned with correct data.
     */
    @Test
    void getCourses_returnsMultipleCourses() {
        Enrollment teacher2Enrollment = new Enrollment();
        teacher2Enrollment.setId(2);
        teacher2Enrollment.setUser(teacher);
        teacher2Enrollment.setCourse(course2);
        teacher2Enrollment.setRole("teacher");

        when(userRepo.findByEmail("ethan.brooks@canvas.com")).thenReturn(Optional.of(student));
        when(courseRepo.findCoursesByUserEmail("ethan.brooks@canvas.com")).thenReturn(List.of(course1, course2));
        when(enrollmentRepo.findTeachersByCourseIds(anyList())).thenReturn(List.of(teacherEnrollment, teacher2Enrollment));
        when(submissionRepo.findAverageGradeByCourseIds(any(), anyList())).thenReturn(List.of());

        List<CourseDTO> result = courseService.getCourses("ethan.brooks@canvas.com");

        assertEquals(2, result.size());
    }

    /**
     * When the user email does not match any user in the DB,
     * getCourses should throw a 404 ResponseStatusException.
     */
    @Test
    void getCourses_throws404_whenUserNotFound() {
        when(userRepo.findByEmail("ghost@canvas.com")).thenReturn(Optional.empty());

        ResponseStatusException ex = assertThrows(
                ResponseStatusException.class,
                () -> courseService.getCourses("ghost@canvas.com")
        );

        assertEquals(404, ex.getStatusCode().value());
    }
}

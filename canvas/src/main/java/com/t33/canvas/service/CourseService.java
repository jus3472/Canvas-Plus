package com.t33.canvas.service;

import com.t33.canvas.dto.CourseDTO;
import com.t33.canvas.model.Course;
import com.t33.canvas.repository.CourseRepo;
import com.t33.canvas.repository.EnrollmentRepo;
import com.t33.canvas.repository.SubmissionRepo;
import com.t33.canvas.repository.UserRepo;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class CourseService {

    private final CourseRepo courseRepo;
    private final EnrollmentRepo enrollmentRepo;
    private final SubmissionRepo submissionRepo;
    private final UserRepo userRepo;

    public List<CourseDTO> getCourses(String userEmail) {
        log.info("Fetching courses for user: {}", userEmail);

        Integer userId = userRepo.findByEmail(userEmail)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "User not found"))
                .getId();

        List<Course> courses = courseRepo.findCoursesByUserEmail(userEmail);

        List<Integer> courseIds = courses.stream()
                .map(Course::getId)
                .toList();

        Map<Integer, String> teacherByCourseId = enrollmentRepo
                .findTeachersByCourseIds(courseIds)
                .stream()
                .collect(Collectors.toMap(
                        e -> e.getCourse().getId(),
                        e -> e.getUser().getFirstName() + " " + e.getUser().getLastName(),
                        (a, b) -> a
                ));

        Map<Integer, Double> gradeByCourseId = submissionRepo
                .findAverageGradeByCourseIds(userId, courseIds)
                .stream()
                .collect(Collectors.toMap(
                        row -> ((Number) row[0]).intValue(),
                        row -> ((Number) row[1]).doubleValue()
                ));

        return courses.stream().map(c -> new CourseDTO(
                c.getId(),
                c.getName(),
                c.getCourseCode(),
                teacherByCourseId.getOrDefault(c.getId(), "TBA"),
                c.getSemester(),
                Math.round(gradeByCourseId.getOrDefault(c.getId(), 0.0) * 100.0) / 100.0,
                0.0
        )).toList();
    }
}

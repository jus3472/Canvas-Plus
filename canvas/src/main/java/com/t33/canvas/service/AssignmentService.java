package com.t33.canvas.service;

import com.t33.canvas.dto.AssignmentDTO;
import com.t33.canvas.model.Assignment;
import com.t33.canvas.model.Submission;
import com.t33.canvas.repository.AssignmentRepo;
import com.t33.canvas.repository.SubmissionRepo;
import com.t33.canvas.repository.UserRepo;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class AssignmentService {

    private final AssignmentRepo assignmentRepo;
    private final SubmissionRepo submissionRepo;
    private final UserRepo userRepo;

    private static final DateTimeFormatter FMT =
            DateTimeFormatter.ofPattern("yyyy-MM-dd'T'HH:mm:ss");

    public List<AssignmentDTO> getAssignments(String userEmail, Integer courseId) {
        log.info("Fetching assignments for course {} for user {}", courseId, userEmail);

        Integer userId = userRepo.findByEmail(userEmail)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "User not found"))
                .getId();

        List<Assignment> assignments = assignmentRepo.findByCourseId(courseId);

        Map<Integer, Submission> submissionByAssignmentId = submissionRepo
                .findByUserIdAndCourseId(userId, courseId)
                .stream()
                .collect(Collectors.toMap(
                        s -> s.getAssignment().getId(),
                        s -> s,
                        (a, b) -> a
                ));

        return assignments.stream().map(a -> {
            Submission sub = submissionByAssignmentId.get(a.getId());
            return new AssignmentDTO(
                    a.getId(),
                    a.getTitle(),
                    a.getAssignmentType(),
                    a.getIcon() != null ? a.getIcon() : "📝",
                    a.getPointsPossible() != null ? a.getPointsPossible() : 0.0,
                    a.getDueAt() != null ? a.getDueAt().format(FMT) : null,
                    sub != null ? sub.getScore() : null,
                    sub != null ? sub.getGrade() : null,
                    sub != null ? sub.getGraderComment() : null
            );
        }).toList();
    }
}

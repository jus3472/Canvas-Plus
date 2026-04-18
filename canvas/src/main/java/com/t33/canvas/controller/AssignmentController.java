package com.t33.canvas.controller;

import com.t33.canvas.dto.AssignmentDTO;
import com.t33.canvas.service.AssignmentService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/courses")
@RequiredArgsConstructor
public class AssignmentController {

    private final AssignmentService assignmentService;

    @GetMapping("/{courseId}/assignments")
    public List<AssignmentDTO> getAssignments(
            @PathVariable Integer courseId,
            @AuthenticationPrincipal UserDetails userDetails) {
        return assignmentService.getAssignments(userDetails.getUsername(), courseId);
    }
}

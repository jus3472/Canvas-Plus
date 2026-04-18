package com.t33.canvas.controller;

import com.t33.canvas.dto.CourseDTO;
import com.t33.canvas.service.CourseService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import java.util.List;

@RestController
@RequestMapping("/courses")
@RequiredArgsConstructor
public class CourseController {

    private final CourseService courseService;

    @GetMapping
    public List<CourseDTO> getCourses(@AuthenticationPrincipal UserDetails userDetails) {
        return courseService.getCourses(userDetails.getUsername());
    }
}

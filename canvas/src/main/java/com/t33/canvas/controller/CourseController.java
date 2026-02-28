package com.t33.canvas.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.t33.canvas.dto.CourseDTO;
import com.t33.canvas.service.CourseService;

@RestController
@RequestMapping("/courses")
public class CourseController {
    private final CourseService courseService;

    public CourseController(CourseService courseService) {
        this.courseService = courseService;
    }

    @GetMapping
    public List<CourseDTO> courses(
        @RequestHeader(name = "X-Demo-User", defaultValue = "demo") String userId
    ) {
        return courseService.getCourses(userId);
    }
}

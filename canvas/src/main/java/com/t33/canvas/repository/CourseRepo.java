package com.t33.canvas.repository;

import java.util.List;
import com.t33.canvas.dto.CourseDTO;

public interface CourseRepo {
    List<CourseDTO> getCourses(String userId);
}

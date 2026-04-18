package com.t33.canvas.repository;

import com.t33.canvas.model.Course;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface CourseRepo extends JpaRepository<Course, Integer> {

    @Query("""
        SELECT c FROM Course c
        JOIN Enrollment e ON e.course.id = c.id
        JOIN User u ON u.id = e.user.id
        WHERE u.email = :email
    """)
    List<Course> findCoursesByUserEmail(@Param("email") String email);
}

package com.t33.canvas.repository;

import com.t33.canvas.model.Enrollment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface EnrollmentRepo extends JpaRepository<Enrollment, Integer> {

    @Query("""
        SELECT e FROM Enrollment e
        JOIN FETCH e.user
        JOIN FETCH e.course
        WHERE e.course.id IN :courseIds
        AND e.role = 'teacher'
    """)
    List<Enrollment> findTeachersByCourseIds(@Param("courseIds") List<Integer> courseIds);
}

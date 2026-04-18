package com.t33.canvas.repository;

import com.t33.canvas.model.Assignment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface AssignmentRepo extends JpaRepository<Assignment, Integer> {

    @Query("""
        SELECT a FROM Assignment a
        WHERE a.course.id = :courseId
        AND a.isPublished = true
        ORDER BY a.dueAt ASC
    """)
    List<Assignment> findByCourseId(@Param("courseId") Integer courseId);
}

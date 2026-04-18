package com.t33.canvas.repository;

import com.t33.canvas.model.Submission;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface SubmissionRepo extends JpaRepository<Submission, Integer> {

    @Query("""
        SELECT s FROM Submission s
        WHERE s.user.id = :userId
        AND s.assignment.course.id = :courseId
    """)
    List<Submission> findByUserIdAndCourseId(
        @Param("userId") Integer userId,
        @Param("courseId") Integer courseId
    );

@Query("""
    SELECT s.assignment.course.id, AVG(s.score / a.pointsPossible * 100)
    FROM Submission s
    JOIN Assignment a ON a.id = s.assignment.id
    WHERE s.user.id = :userId
    AND s.assignment.course.id IN :courseIds
    GROUP BY s.assignment.course.id
""")
List<Object[]> findAverageGradeByCourseIds(
    @Param("userId") Integer userId,
    @Param("courseIds") List<Integer> courseIds
);
}

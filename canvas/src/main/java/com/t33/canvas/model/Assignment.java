package com.t33.canvas.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "assignments")
public class Assignment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "course_id", nullable = false)
    private Course course;

    @Column(nullable = false)
    private String title;

    @Column(name = "points_possible")
    private Double pointsPossible;

    @Column(name = "due_at")
    private LocalDateTime dueAt;

    @Column(name = "is_published")
    private Boolean isPublished;

    @Column(name = "assignment_type")
    private String assignmentType;

    private String icon;
}

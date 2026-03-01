package com.t33.canvas.service;

import java.io.InputStream;
import java.util.List;

import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Service;

import com.t33.canvas.dto.CourseDTO;
import com.t33.canvas.repository.CourseRepo;

import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.ObjectMapper;

@Service
public class CourseService implements CourseRepo{

    private final ObjectMapper mapper;

    public CourseService(ObjectMapper mapper) {this.mapper = mapper;}
    /**
     * For Sprint 1, we will just use mock data, until we can get a developer key to access the real API.
     * In the meantime, we will store mock data in a json file and return the "Course objects" from there.
     */
    @Override
    public List<CourseDTO> getCourses(String userId) {
        try (InputStream is = new ClassPathResource("mock/courses.json").getInputStream()) {
            return mapper.readValue(is, new TypeReference<List<CourseDTO>>() {});
        } catch (Exception e) {
            throw new RuntimeException("Failed to load mock courses.json", e);
        }
    }

}

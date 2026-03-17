package com.t33.canvas.service;

import java.io.InputStream;
import java.util.List;

import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Service;

import com.t33.canvas.dto.CourseDTO;
import com.t33.canvas.dto.TodoDTO;
import com.t33.canvas.repository.ToDoRepo;

import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.ObjectMapper;

@Service
public class ToDoService implements ToDoRepo {

    private final ObjectMapper mapper;

    public ToDoService(ObjectMapper mapper) {
        this.mapper = mapper;
    }

    @Override
    public List<TodoDTO> getTodos(String userId) {
        try (InputStream is = new ClassPathResource("mock/todo.json").getInputStream()) {
            return mapper.readValue(is, new TypeReference<List<TodoDTO>>() {
            });
        } catch (Exception e) {
            throw new RuntimeException("Failed to load mock todo.json", e);
        }
    }

}

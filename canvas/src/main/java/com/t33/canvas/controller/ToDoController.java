package com.t33.canvas.controller;

import java.util.List;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.t33.canvas.dto.TodoDTO;
import com.t33.canvas.service.ToDoService;

@RestController
@CrossOrigin(origins = "http://localhost:5173")
@RequestMapping({"/todo", "/api/v1/todos"})
public class ToDoController {

    private final ToDoService toDoService;

    public ToDoController(ToDoService toDoService) {
        this.toDoService = toDoService;
    }

    @GetMapping
    public List<TodoDTO> todos(
            @RequestHeader(name = "X-Demo-User", defaultValue = "ethan.brooks@canvas.com") String userId) {
        return toDoService.getTodos(userId);
    }
}

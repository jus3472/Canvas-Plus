package com.t33.canvas.repository;

import java.util.List;

import com.t33.canvas.dto.TodoDTO;

public interface ToDoRepo {
    List<TodoDTO> getTodos(String userId);
}

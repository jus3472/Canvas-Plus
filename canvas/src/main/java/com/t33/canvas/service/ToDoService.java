package com.t33.canvas.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.t33.canvas.dto.TodoDTO;
import com.t33.canvas.repository.ToDoRepo;
import com.t33.canvas.repository.UserRepo;

/**
 * Service layer for to-do items.
 *
 * Resolves the requested demo user and delegates DB lookups to ToDoRepo.
 */
@Service
public class ToDoService {

    private static final String DEFAULT_DEMO_USER = "ethan.brooks@canvas.com";

    private final ToDoRepo toDoRepo;
    private final UserRepo userRepo;

    public ToDoService(ToDoRepo toDoRepo, UserRepo userRepo) {
        this.toDoRepo = toDoRepo;
        this.userRepo = userRepo;
    }

    public List<TodoDTO> getTodos(String userId) {
        return toDoRepo.getTodos(resolveUserId(userId));
    }

    private int resolveUserId(String requestedUser) {
        String normalizedUser = requestedUser == null || requestedUser.isBlank()
                ? DEFAULT_DEMO_USER
                : requestedUser.trim();

        if ("demo".equalsIgnoreCase(normalizedUser)) {
            normalizedUser = DEFAULT_DEMO_USER;
        }

        if (normalizedUser.chars().allMatch(Character::isDigit)) {
            int parsedUserId = Integer.parseInt(normalizedUser);
            return userRepo.findById(parsedUserId)
                    .map(user -> user.getId())
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.NOT_FOUND,
                            "Unknown todo user: " + requestedUser));
        }

        return userRepo.findByEmail(normalizedUser)
                .map(user -> user.getId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Unknown todo user: " + requestedUser));
    }
}

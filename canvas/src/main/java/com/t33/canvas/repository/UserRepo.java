package com.t33.canvas.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import com.t33.canvas.dto.User;


@Repository
@Transactional
public interface UserRepo extends JpaRepository<User, Integer> {

    @Transactional(readOnly = true)
    Optional<User> findByEmail(String email);
    
    @Transactional(readOnly = true)
    boolean existsByEmail(String email);
}

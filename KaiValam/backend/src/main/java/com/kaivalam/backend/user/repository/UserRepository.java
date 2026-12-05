package com.kaivalam.backend.user.repository;

import com.kaivalam.backend.user.model.Role;
import com.kaivalam.backend.user.model.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;

public interface UserRepository extends MongoRepository<User, String> {
    Optional<User> findByEmail(String email);
    Optional<User> findByPhone(String phone);
    boolean existsByEmail(String email);
    boolean existsByPhone(String phone);
    boolean existsByRole(Role role);
    long countByRole(Role role);
    Page<User> findByRole(Role role, Pageable pageable);
}


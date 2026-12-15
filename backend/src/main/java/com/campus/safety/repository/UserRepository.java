package com.campus.safety.repository;

import com.campus.safety.entity.Role;
import com.campus.safety.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmailIgnoreCase(String email);
    boolean existsByEmailIgnoreCase(String email);
    List<User> findByRole(Role role);
    List<User> findByRoleIn(List<Role> roles);
    long countByRole(Role role);
    long countByRoleAndEnabledTrue(Role role);
}

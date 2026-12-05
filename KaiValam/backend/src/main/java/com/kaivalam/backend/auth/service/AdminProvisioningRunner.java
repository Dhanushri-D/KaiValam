package com.kaivalam.backend.auth.service;

import com.kaivalam.backend.common.util.CodeGenerator;
import com.kaivalam.backend.config.AppProperties;
import com.kaivalam.backend.user.model.AccountStatus;
import com.kaivalam.backend.user.model.Role;
import com.kaivalam.backend.user.model.User;
import com.kaivalam.backend.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class AdminProvisioningRunner implements ApplicationRunner {

    private final AppProperties appProperties;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(ApplicationArguments args) {
        var seed = appProperties.getAdmin().getSeed();
        if (!seed.isEnabled()) {
            return;
        }
        if (seed.getEmail() == null || seed.getEmail().isBlank()
                || seed.getPassword() == null || seed.getPassword().isBlank()) {
            log.warn("Admin seed enabled, but INITIAL_ADMIN_EMAIL or INITIAL_ADMIN_PASSWORD is missing. Skipping provisioning.");
            return;
        }
        if (userRepository.existsByRole(Role.ADMIN)) {
            log.info("Administrator account already exists; skipping initial admin provisioning.");
            return;
        }

        String normalizedEmail = CodeGenerator.normalizeEmail(seed.getEmail());
        String normalizedPhone = CodeGenerator.normalizePhone(seed.getPhone());

        if (userRepository.existsByEmail(normalizedEmail)) {
            log.warn("Cannot provision initial admin: email {} already belongs to another account.", normalizedEmail);
            return;
        }

        User admin = User.builder()
                .fullName(seed.getFullName().trim())
                .email(normalizedEmail)
                .phone(normalizedPhone.isBlank() ? "+919000000000" : normalizedPhone)
                .passwordHash(passwordEncoder.encode(seed.getPassword()))
                .role(Role.ADMIN)
                .status(AccountStatus.ACTIVE)
                .emailVerified(true)
                .preferredLanguage("en")
                .build();
        userRepository.save(admin);
        log.info("Initial ADMIN account provisioned securely for {}", normalizedEmail);
    }
}


package com.kaivalam.backend.common.util;

import com.kaivalam.backend.common.exception.ForbiddenException;
import com.kaivalam.backend.common.exception.UnauthorizedException;
import com.kaivalam.backend.security.UserPrincipal;
import com.kaivalam.backend.user.model.Role;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

public final class SecurityUtils {
    private SecurityUtils() {}

    public static UserPrincipal requireCurrentUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !(auth.getPrincipal() instanceof UserPrincipal principal)) {
            throw new UnauthorizedException("Authentication required.");
        }
        return principal;
    }

    public static boolean isAdmin(UserPrincipal principal) {
        return principal != null && principal.getRole() == Role.ADMIN;
    }

    public static void requireAdminOrUser(String ownerUserId) {
        UserPrincipal current = requireCurrentUser();
        if (current.getRole() != Role.ADMIN && !current.getId().equals(ownerUserId)) {
            throw new ForbiddenException("You do not have permission to access or modify this resource.");
        }
    }
}


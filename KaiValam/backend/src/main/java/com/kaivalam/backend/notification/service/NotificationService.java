package com.kaivalam.backend.notification.service;

import com.kaivalam.backend.common.util.SecurityUtils;
import com.kaivalam.backend.notification.model.AppNotification;
import com.kaivalam.backend.notification.repository.NotificationRepository;
import com.kaivalam.backend.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepository;

    public void notifyRole(String targetRole, String title, String message, String targetRoute) {
        notificationRepository.save(AppNotification.builder()
                .targetRole(targetRole)
                .title(title)
                .message(message)
                .targetRoute(targetRoute)
                .build());
    }

    public void notifyUser(String recipientUserId, String targetRole, String title, String message, String targetRoute) {
        notificationRepository.save(AppNotification.builder()
                .recipientUserId(recipientUserId)
                .targetRole(targetRole)
                .title(title)
                .message(message)
                .targetRoute(targetRoute)
                .build());
    }

    public List<AppNotification> getMyNotifications() {
        UserPrincipal current = SecurityUtils.requireCurrentUser();
        return notificationRepository.findTop25ByRecipientUserIdOrTargetRoleOrderByCreatedAtDesc(
                current.getId(), current.getRole().name()
        );
    }

    public void markAllRead() {
        UserPrincipal current = SecurityUtils.requireCurrentUser();
        List<AppNotification> byUser = notificationRepository.findByRecipientUserIdAndReadFalse(current.getId());
        List<AppNotification> byRole = notificationRepository.findByTargetRoleAndReadFalse(current.getRole().name());
        byUser.forEach(n -> n.setRead(true));
        byRole.forEach(n -> n.setRead(true));
        notificationRepository.saveAll(byUser);
        notificationRepository.saveAll(byRole);
    }
}


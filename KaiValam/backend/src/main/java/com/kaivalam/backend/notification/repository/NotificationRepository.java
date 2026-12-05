package com.kaivalam.backend.notification.repository;

import com.kaivalam.backend.notification.model.AppNotification;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface NotificationRepository extends MongoRepository<AppNotification, String> {
    List<AppNotification> findTop25ByRecipientUserIdOrTargetRoleOrderByCreatedAtDesc(String recipientUserId, String targetRole);
    List<AppNotification> findByTargetRoleAndReadFalse(String targetRole);
    List<AppNotification> findByRecipientUserIdAndReadFalse(String recipientUserId);
}


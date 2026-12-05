package com.kaivalam.backend.notification.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "notifications")
@CompoundIndex(name = "idx_notif_user", def = "{'recipientUserId': 1, 'read': 1, 'createdAt': -1}")
@CompoundIndex(name = "idx_notif_role", def = "{'targetRole': 1, 'read': 1, 'createdAt': -1}")
public class AppNotification {

    @Id
    private String id;

    private String recipientUserId;
    private String targetRole;
    private String title;
    private String message;
    private String targetRoute;

    @Builder.Default
    private boolean read = false;

    @CreatedDate
    private Instant createdAt;

    @LastModifiedDate
    private Instant updatedAt;
}


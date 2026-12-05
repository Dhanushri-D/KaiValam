package com.kaivalam.backend.audit.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "auditLogs")
@CompoundIndex(name = "idx_audit_entity", def = "{'entityType': 1, 'entityId': 1, 'createdAt': -1}")
@CompoundIndex(name = "idx_audit_actor", def = "{'actorUserId': 1, 'createdAt': -1}")
public class AuditLog {

    @Id
    private String id;

    private String actorUserId;
    private String actorRole;
    private String action;
    private String entityType;
    private String entityId;
    private String details;
    private String ipAddress;

    @CreatedDate
    private Instant createdAt;
}


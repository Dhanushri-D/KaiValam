package com.kaivalam.backend.cluster.model;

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
import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "clusterMemberships")
@CompoundIndex(name = "idx_cluster_member_unique", def = "{'clusterId': 1, 'artisanProfileId': 1}", unique = true)
public class ClusterMembership {

    @Id
    private String id;

    private String clusterId;
    private String artisanProfileId;
    private String groupName;

    @Builder.Default
    private String roleInCluster = "MEMBER";

    @Builder.Default
    private LocalDate joinedDate = LocalDate.now();

    @Builder.Default
    private String status = "ACTIVE";

    @CreatedDate
    private Instant createdAt;

    @LastModifiedDate
    private Instant updatedAt;
}


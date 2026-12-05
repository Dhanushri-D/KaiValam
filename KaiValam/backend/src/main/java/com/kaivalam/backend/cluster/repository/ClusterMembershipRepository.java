package com.kaivalam.backend.cluster.repository;

import com.kaivalam.backend.cluster.model.ClusterMembership;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface ClusterMembershipRepository extends MongoRepository<ClusterMembership, String> {
    List<ClusterMembership> findByClusterId(String clusterId);
    List<ClusterMembership> findByArtisanProfileId(String artisanProfileId);
    Optional<ClusterMembership> findByClusterIdAndArtisanProfileId(String clusterId, String artisanProfileId);
}


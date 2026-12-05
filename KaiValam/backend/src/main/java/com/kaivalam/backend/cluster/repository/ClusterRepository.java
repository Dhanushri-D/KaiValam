package com.kaivalam.backend.cluster.repository;

import com.kaivalam.backend.cluster.model.Cluster;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;

public interface ClusterRepository extends MongoRepository<Cluster, String> {
    Optional<Cluster> findByCode(String code);
}


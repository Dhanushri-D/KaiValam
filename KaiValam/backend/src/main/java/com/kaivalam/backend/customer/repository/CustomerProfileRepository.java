package com.kaivalam.backend.customer.repository;

import com.kaivalam.backend.customer.model.CustomerProfile;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;

public interface CustomerProfileRepository extends MongoRepository<CustomerProfile, String> {
    Optional<CustomerProfile> findByUserId(String userId);
    Optional<CustomerProfile> findByCustomerCode(String customerCode);
    Optional<CustomerProfile> findByEmail(String email);
}


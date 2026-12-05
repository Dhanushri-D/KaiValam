package com.kaivalam.backend.payment.repository;

import com.kaivalam.backend.payment.model.PaymentRecord;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface PaymentRecordRepository extends MongoRepository<PaymentRecord, String> {
    List<PaymentRecord> findByTargetEntityIdOrderByCreatedAtDesc(String targetEntityId);
    Optional<PaymentRecord> findByIdempotencyKey(String idempotencyKey);
}


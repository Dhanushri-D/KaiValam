package com.kaivalam.backend.review.repository;

import com.kaivalam.backend.review.model.Review;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface ReviewRepository extends MongoRepository<Review, String> {
    List<Review> findByProductIdOrderByCreatedAtDesc(String productId);
    List<Review> findByArtisanProfileIdOrderByCreatedAtDesc(String artisanProfileId);
}


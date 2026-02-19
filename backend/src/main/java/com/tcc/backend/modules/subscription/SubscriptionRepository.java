package com.tcc.backend.modules.subscription;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface SubscriptionRepository extends JpaRepository<Subscription, UUID> {
    Optional<Subscription> findByUserIdAndStatus(UUID userId, String status);
    Optional<Subscription> findTopByUserIdOrderByCreatedAtDesc(UUID userId);
}

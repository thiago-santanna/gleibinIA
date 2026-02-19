package com.tcc.backend.modules.subscription;

import com.tcc.backend.common.exception.BusinessException;
import com.tcc.backend.common.exception.ResourceNotFoundException;
import com.tcc.backend.modules.subscription.dto.PlanResponse;
import com.tcc.backend.modules.subscription.dto.SubscriptionResponse;
import com.tcc.backend.modules.user.User;
import com.tcc.backend.security.SecurityUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
@RequiredArgsConstructor
public class SubscriptionService {

    private final PlanRepository planRepository;
    private final SubscriptionRepository subscriptionRepository;
    private final SecurityUtils securityUtils;

    public List<PlanResponse> getPlans() {
        return planRepository.findByActiveTrueOrderByPriceAsc()
                .stream().map(this::toPlanResponse).toList();
    }

    public SubscriptionResponse getCurrentSubscription() {
        User user = securityUtils.getCurrentUser();
        Subscription subscription = subscriptionRepository
                .findByUserIdAndStatus(user.getId(), "active")
                .orElse(null);
        return subscription != null ? toSubscriptionResponse(subscription) : null;
    }

    @Transactional
    public SubscriptionResponse subscribe(String planId) {
        User user = securityUtils.getCurrentUser();
        Plan plan = planRepository.findById(planId)
                .orElseThrow(() -> new ResourceNotFoundException("Plano", "id", planId));

        // Cancel current subscription if exists
        subscriptionRepository.findByUserIdAndStatus(user.getId(), "active")
                .ifPresent(sub -> {
                    sub.setStatus("cancelled");
                    subscriptionRepository.save(sub);
                });

        Subscription subscription = Subscription.builder()
                .user(user)
                .plan(plan)
                .startDate(Instant.now())
                .endDate(Instant.now().plus(30, ChronoUnit.DAYS))
                .build();

        return toSubscriptionResponse(subscriptionRepository.save(subscription));
    }

    @Transactional
    public void cancelSubscription() {
        User user = securityUtils.getCurrentUser();
        Subscription subscription = subscriptionRepository
                .findByUserIdAndStatus(user.getId(), "active")
                .orElseThrow(() -> new BusinessException("Nenhuma assinatura ativa encontrada"));

        subscription.setStatus("cancelled");
        subscription.setAutoRenew(false);
        subscriptionRepository.save(subscription);
    }

    private PlanResponse toPlanResponse(Plan plan) {
        return PlanResponse.builder()
                .id(plan.getId())
                .name(plan.getName())
                .description(plan.getDescription())
                .price(plan.getPrice())
                .currency(plan.getCurrency())
                .interval(plan.getBillingInterval())
                .maxProjects(plan.getMaxProjects())
                .maxMessagesPerDay(plan.getMaxMessagesPerDay())
                .features(plan.getFeatures())
                .highlighted(plan.isHighlighted())
                .build();
    }

    private SubscriptionResponse toSubscriptionResponse(Subscription sub) {
        return SubscriptionResponse.builder()
                .id(sub.getId())
                .planId(sub.getPlan().getId())
                .plan(toPlanResponse(sub.getPlan()))
                .status(sub.getStatus())
                .startDate(sub.getStartDate())
                .endDate(sub.getEndDate())
                .autoRenew(sub.isAutoRenew())
                .build();
    }
}

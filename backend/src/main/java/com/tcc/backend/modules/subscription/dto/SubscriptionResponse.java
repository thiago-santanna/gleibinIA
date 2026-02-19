package com.tcc.backend.modules.subscription.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SubscriptionResponse {
    private UUID id;
    private String planId;
    private PlanResponse plan;
    private String status;
    private Instant startDate;
    private Instant endDate;
    private boolean autoRenew;
}

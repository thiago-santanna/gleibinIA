package com.tcc.backend.modules.subscription.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PlanResponse {
    private String id;
    private String name;
    private String description;
    private BigDecimal price;
    private String currency;
    private String interval;
    private int maxProjects;
    private int maxMessagesPerDay;
    private List<String> features;
    private boolean highlighted;
}

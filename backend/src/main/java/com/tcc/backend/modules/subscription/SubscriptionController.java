package com.tcc.backend.modules.subscription;

import com.tcc.backend.common.dto.ApiResponse;
import com.tcc.backend.modules.subscription.dto.PlanResponse;
import com.tcc.backend.modules.subscription.dto.SubscriptionResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/subscriptions")
@RequiredArgsConstructor
@Tag(name = "Assinaturas", description = "Gerenciamento de planos e assinaturas")
public class SubscriptionController {

    private final SubscriptionService subscriptionService;

    @GetMapping("/plans")
    @Operation(summary = "Listar planos disponíveis")
    public ResponseEntity<ApiResponse<List<PlanResponse>>> getPlans() {
        return ResponseEntity.ok(ApiResponse.ok(subscriptionService.getPlans()));
    }

    @GetMapping("/current")
    @Operation(summary = "Obter assinatura atual do usuário")
    public ResponseEntity<ApiResponse<SubscriptionResponse>> getCurrent() {
        return ResponseEntity.ok(ApiResponse.ok(subscriptionService.getCurrentSubscription()));
    }

    @PostMapping
    @Operation(summary = "Assinar um plano")
    public ResponseEntity<ApiResponse<SubscriptionResponse>> subscribe(
            @RequestBody Map<String, String> body) {
        String planId = body.get("planId");
        return ResponseEntity.ok(ApiResponse.ok(
                subscriptionService.subscribe(planId), "Assinatura ativada com sucesso"));
    }

    @PostMapping("/cancel")
    @Operation(summary = "Cancelar assinatura")
    public ResponseEntity<ApiResponse<Void>> cancel() {
        subscriptionService.cancelSubscription();
        return ResponseEntity.ok(ApiResponse.ok(null, "Assinatura cancelada"));
    }
}

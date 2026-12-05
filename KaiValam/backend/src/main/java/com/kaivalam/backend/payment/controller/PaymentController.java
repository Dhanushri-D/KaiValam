package com.kaivalam.backend.payment.controller;

import com.kaivalam.backend.common.constants.AppConstants;
import com.kaivalam.backend.common.response.ApiResponse;
import com.kaivalam.backend.payment.model.ArtisanPayment;
import com.kaivalam.backend.payment.service.PaymentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.RequiredArgsConstructor;
import lombok.Setter;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping(AppConstants.API_V1 + "/payments")
@RequiredArgsConstructor
@Tag(name = "Payments", description = "Accepted-quantity artisan payroll, approvals, and payout statements")
public class PaymentController {

    private final PaymentService paymentService;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','ARTISAN')")
    @Operation(summary = "List artisan payment statements (scoped for ARTISAN)")
    public ApiResponse<List<ArtisanPayment>> list() {
        return ApiResponse.ok(paymentService.listPaymentsForCurrentUser());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Create artisan payment statement from accepted quantity (Admin only)")
    public ApiResponse<ArtisanPayment> create(@Valid @RequestBody CreatePaymentRequest req) {
        return ApiResponse.ok("Payment statement created", paymentService.createManualPayment(
                req.getArtisanProfileId(), req.getPaymentMethod(), req.getAcceptedQty(),
                req.getRate(), req.getAdvances(), req.getDeductions(),
                req.getWorkCompletedLabel(), req.getIdempotencyKey()
        ));
    }

    @PostMapping("/{id}/approve")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Approve payment statement (Admin only)")
    public ApiResponse<ArtisanPayment> approve(@PathVariable String id) {
        return ApiResponse.ok("Payment approved", paymentService.approvePayment(id));
    }

    @PostMapping("/{id}/payout")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Record artisan payout or advance with duplicate-payment protection (Admin only)")
    public ApiResponse<ArtisanPayment> payout(@PathVariable String id, @Valid @RequestBody RecordPayoutRequest req) {
        return ApiResponse.ok("Payout recorded", paymentService.recordPayout(
                id, req.getPayAmount(), req.getAddAdvance(), req.getMode(), req.getIdempotencyKey()
        ));
    }

    @Getter @Setter
    public static class CreatePaymentRequest {
        @NotBlank private String artisanProfileId;
        private String paymentMethod = "PIECE_RATE";
        @Min(1) private int acceptedQty;
        @NotNull @DecimalMin("0.0") private BigDecimal rate;
        @DecimalMin("0.0") private BigDecimal advances = BigDecimal.ZERO;
        @DecimalMin("0.0") private BigDecimal deductions = BigDecimal.ZERO;
        private String workCompletedLabel;
        private String idempotencyKey;
    }

    @Getter @Setter
    public static class RecordPayoutRequest {
        @DecimalMin("0.0") private BigDecimal payAmount = BigDecimal.ZERO;
        @DecimalMin("0.0") private BigDecimal addAdvance = BigDecimal.ZERO;
        private String mode = "BANK_TRANSFER";
        private String idempotencyKey;
    }
}


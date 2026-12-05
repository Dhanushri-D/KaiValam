package com.kaivalam.backend.payment.service;

import com.kaivalam.backend.artisan.model.ArtisanProfile;
import com.kaivalam.backend.artisan.repository.ArtisanProfileRepository;
import com.kaivalam.backend.audit.service.AuditService;
import com.kaivalam.backend.common.exception.BadRequestException;
import com.kaivalam.backend.common.exception.ConflictException;
import com.kaivalam.backend.common.exception.ResourceNotFoundException;
import com.kaivalam.backend.common.util.CodeGenerator;
import com.kaivalam.backend.common.util.SecurityUtils;
import com.kaivalam.backend.payment.model.ArtisanPayment;
import com.kaivalam.backend.payment.model.PaymentRecord;
import com.kaivalam.backend.payment.repository.ArtisanPaymentRepository;
import com.kaivalam.backend.payment.repository.PaymentRecordRepository;
import com.kaivalam.backend.security.UserPrincipal;
import com.kaivalam.backend.user.model.Role;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class PaymentService {

    private final ArtisanPaymentRepository paymentRepository;
    private final PaymentRecordRepository paymentRecordRepository;
    private final ArtisanProfileRepository artisanProfileRepository;
    private final AuditService auditService;

    public List<ArtisanPayment> listPaymentsForCurrentUser() {
        UserPrincipal current = SecurityUtils.requireCurrentUser();
        if (current.getRole() == Role.ARTISAN) {
            ArtisanProfile artisan = artisanProfileRepository.findByUserId(current.getId())
                    .orElseThrow(() -> new ResourceNotFoundException("Artisan profile not found."));
            return paymentRepository.findByArtisanProfileIdOrderByCreatedAtDesc(artisan.getId());
        }
        return paymentRepository.findAllByOrderByCreatedAtDesc();
    }

    public ArtisanPayment createManualPayment(
            String artisanProfileId,
            String paymentMethod,
            int acceptedQty,
            BigDecimal rate,
            BigDecimal advances,
            BigDecimal deductions,
            String workCompletedLabel,
            String idempotencyKey
    ) {
        if (idempotencyKey != null && !idempotencyKey.isBlank()) {
            var existing = paymentRepository.findByIdempotencyKey(idempotencyKey.trim());
            if (existing.isPresent()) return existing.get();
        }
        if (acceptedQty <= 0) {
            throw new BadRequestException("Accepted quantity must be positive.");
        }
        if (rate == null || rate.compareTo(BigDecimal.ZERO) < 0) {
            throw new BadRequestException("Rate cannot be negative.");
        }

        ArtisanProfile artisan = artisanProfileRepository.findById(artisanProfileId)
                .orElseThrow(() -> new ResourceNotFoundException("Artisan profile not found."));

        BigDecimal gross = rate.multiply(BigDecimal.valueOf(acceptedQty));
        return paymentRepository.save(ArtisanPayment.builder()
                .paymentCode(CodeGenerator.nextCode("PAY"))
                .artisanProfileId(artisan.getId())
                .artisanNameSnapshot(artisan.getFullName())
                .paymentMethod(paymentMethod != null ? paymentMethod : artisan.getPaymentMethod())
                .workCompletedLabel(workCompletedLabel != null && !workCompletedLabel.isBlank()
                        ? workCompletedLabel.trim()
                        : acceptedQty + " accepted units @ " + rate)
                .acceptedQty(acceptedQty)
                .rejectedQtyExcluded(0)
                .rate(rate)
                .grossEarnings(gross)
                .advances(advances != null ? advances : BigDecimal.ZERO)
                .deductions(deductions != null ? deductions : BigDecimal.ZERO)
                .status("PENDING")
                .paymentDate(LocalDate.now())
                .idempotencyKey(idempotencyKey != null && !idempotencyKey.isBlank() ? idempotencyKey.trim() : null)
                .build());
    }

    public ArtisanPayment approvePayment(String paymentId) {
        ArtisanPayment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() -> new ResourceNotFoundException("Payment statement not found."));
        if ("PAID".equals(payment.getStatus())) {
            throw new ConflictException("Payment has already been disbursed.");
        }
        payment.setStatus("APPROVED");
        return paymentRepository.save(payment);
    }

    public ArtisanPayment recordPayout(
            String paymentId,
            BigDecimal payAmount,
            BigDecimal addAdvance,
            String mode,
            String idempotencyKey
    ) {
        if (idempotencyKey != null && !idempotencyKey.isBlank()) {
            var existing = paymentRecordRepository.findByIdempotencyKey(idempotencyKey.trim());
            if (existing.isPresent()) {
                return paymentRepository.findById(paymentId)
                        .orElseThrow(() -> new ResourceNotFoundException("Payment statement not found."));
            }
        }

        UserPrincipal admin = SecurityUtils.requireCurrentUser();
        ArtisanPayment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() -> new ResourceNotFoundException("Payment statement not found."));

        if ("PAID".equals(payment.getStatus())) {
            throw new ConflictException("Duplicate payout blocked: this statement is already fully paid.");
        }

        BigDecimal pay = payAmount != null ? payAmount : BigDecimal.ZERO;
        BigDecimal adv = addAdvance != null ? addAdvance : BigDecimal.ZERO;
        if (pay.compareTo(BigDecimal.ZERO) < 0 || adv.compareTo(BigDecimal.ZERO) < 0) {
            throw new BadRequestException("Payout and advance amounts must be non-negative.");
        }

        BigDecimal nextAdv = payment.getAdvances().add(adv);
        BigDecimal netPayable = payment.getGrossEarnings().subtract(nextAdv).subtract(payment.getDeductions()).max(BigDecimal.ZERO);
        BigDecimal nextPaid = payment.getPaidAmount().add(pay);

        if (nextPaid.compareTo(netPayable) > 0 && pay.compareTo(BigDecimal.ZERO) > 0) {
            throw new BadRequestException("Payout exceeds net payable balance (" + netPayable + ").");
        }

        payment.setAdvances(nextAdv);
        payment.setPaidAmount(nextPaid);
        if (nextPaid.compareTo(netPayable) >= 0) {
            payment.setStatus("PAID");
        } else if (nextPaid.compareTo(BigDecimal.ZERO) > 0) {
            payment.setStatus("PARTIALLY_PAID");
        }
        ArtisanPayment saved = paymentRepository.save(payment);

        if (pay.compareTo(BigDecimal.ZERO) > 0) {
            paymentRecordRepository.save(PaymentRecord.builder()
                    .referenceCode(CodeGenerator.nextCode("PR"))
                    .category("ARTISAN_PAYOUT")
                    .targetEntityId(saved.getId())
                    .amount(pay)
                    .mode(mode != null ? mode : "BANK_TRANSFER")
                    .status("COMPLETED")
                    .notes("Payout for " + saved.getPaymentCode())
                    .recordedByUserId(admin.getId())
                    .idempotencyKey(idempotencyKey != null && !idempotencyKey.isBlank() ? idempotencyKey.trim() : null)
                    .build());
        }

        auditService.log(admin.getId(), admin.getRole().name(), "ARTISAN_PAYOUT_RECORDED",
                "ArtisanPayment", saved.getId(),
                "Paid=" + pay + ", newStatus=" + saved.getStatus(), null);

        return saved;
    }
}


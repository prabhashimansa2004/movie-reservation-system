package com.moviereservation.modules.payment.repository;

import com.moviereservation.modules.payment.dto.BankSlipDetailDTO;
import java.math.BigDecimal;
import java.util.List;

public interface BankSlipRepository {
    Long uploadSlip(Long bookingId, String slipUrl, BigDecimal amount, String transactionReference);
    List<BankSlipDetailDTO> findPendingSlips();
    boolean verifySlip(Long paymentId, String status, Long staffUserId, String notes);
}

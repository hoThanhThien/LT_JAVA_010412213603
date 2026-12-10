package com.example.laundry.services;

import com.example.laundry.client.CassoOpenPlatformClient;
import com.example.laundry.dto.*;
import com.example.laundry.models.user.StoreOwner;
import com.example.laundry.utils.ApiResponse;

import java.util.List;

public interface PaymentService {
  PaymentResponse getPaymentInfo(PaymentRequest paymentRequest);
  ApiResponse<Object> checkPaymentStatus(Long orderId);
  ApiResponse<Object> checkPaymentStatus(Long orderId, String guestToken);
//  ApiResponse<Object> verifyPaymentFromBank(Long orderId);
  void pollBankTransactions();

  List<CassoOpenPlatformClient.DeeplinkApp> getDeeplinkApps(String os);
  CassoOpenPlatformClient.DeeplinkInfo createOrderDeeplink(DeeplinkCreateDTO request);
  CassoOpenPlatformClient.PaykitLookupData lookupBankAccount(String bin, String accountNumber);

  ApiResponse<PaymentRecordDTO> confirmOrderPayment(Long orderId, PaymentConfirmRequest request);
  ApiResponse<PaymentRecordDTO> cancelOrderPayment(Long orderId, String note);

  record CreditTransactionCandidate(
      String externalTransactionId,
      Double amount,
      String description,
      java.time.OffsetDateTime transactionTime,
      String transactionDate
  ) {}

  PagedResponse<PaymentRecordDTO> getAdminPayments(int page, int size);
  PagedResponse<PaymentRecordDTO> getStoreOwnerPayments(StoreOwner storeOwner, int page, int size);
  ApiResponse<BankSyncRequest.BankSyncResultDTO> syncBankTransactionsForAdmin(BankSyncRequest request);
  List<Long> reconcileCreditTransactions(
      List<CreditTransactionCandidate> candidates,
      String paymentMethod,
      String confirmedBy,
      String note
  );
}

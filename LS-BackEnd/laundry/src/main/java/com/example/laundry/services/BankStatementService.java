package com.example.laundry.services;

import com.example.laundry.dto.BankStatementDTOs;
import com.example.laundry.dto.BankSyncRequest;
import com.example.laundry.utils.ApiResponse;

public interface BankStatementService {
    BankStatementDTOs.QueryResponse queryStatements(
            String accountId,
            String fromDate,
            String toDate,
            String accountNumber
    );

    BankStatementDTOs.SyncResponse syncStatements(BankStatementDTOs.SyncRequest request);

    ApiResponse<BankSyncRequest.BankSyncResultDTO> syncRecentIntoOrdersForPaymentConsole();

    void pollPendingOrdersWithTransactionsV3();
}

package com.example.laundry.services.impl;

import com.example.laundry.dto.*;
import com.example.laundry.models.order.ConsultationRequest;
import com.example.laundry.models.order.ConsultationStatus;
import com.example.laundry.models.shop.LaundryShop;
import com.example.laundry.models.user.Customer;
import com.example.laundry.models.user.StoreOwner;
import com.example.laundry.repository.ConsultationRequestRepository;
import com.example.laundry.repository.LaundryShopRepository;
import com.example.laundry.services.ConsultationService;
import com.example.laundry.utils.ApiResponse;
import com.example.laundry.utils.PaginationUtils;
import com.example.laundry.utils.UserValidator;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Date;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ConsultationServiceImpl implements ConsultationService {

    private final ConsultationRequestRepository consultationRequestRepository;
    private final LaundryShopRepository laundryShopRepository;

    @Override
    @Transactional
    public ApiResponse<ConsultationResponse> createConsultation(Customer currentCustomer, ConsultationRequestDTO dto) {
        String rawName = (dto != null && dto.getCustomerName() != null && !dto.getCustomerName().isBlank())
                ? dto.getCustomerName().trim()
                : (currentCustomer != null ? currentCustomer.getUsername() : null);
        if (rawName == null || rawName.isBlank()) {
            return new ApiResponse<>("Vui lòng nhập họ và tên của bạn!", null);
        }

        String rawPhone = (dto != null && dto.getPhone() != null && !dto.getPhone().isBlank())
                ? dto.getPhone().trim()
                : (currentCustomer != null ? currentCustomer.getPhone() : null);
        if (rawPhone == null || !UserValidator.isValidPhone(rawPhone)) {
            return new ApiResponse<>("Số điện thoại liên hệ không hợp lệ! Phải có đúng 10 chữ số.", null);
        }

        LaundryShop shop = null;
        if (dto != null && dto.getLaundryShopId() != null && dto.getLaundryShopId() > 0) {
            if (dto.getLaundryShopId() > Integer.MAX_VALUE) {
                return new ApiResponse<>("ID cửa hàng không hợp lệ!", null);
            }
            shop = laundryShopRepository.findById(dto.getLaundryShopId().intValue()).orElse(null);
            if (shop == null) {
                return new ApiResponse<>("Không tìm thấy cửa hàng đã chọn!", null);
            }
        }

        String trimmedNote = (dto != null && dto.getNote() != null && !dto.getNote().isBlank())
                ? dto.getNote().trim()
                : null;
        if (trimmedNote != null && trimmedNote.length() > 500) {
            trimmedNote = trimmedNote.substring(0, 500);
        }

        ConsultationRequest request = ConsultationRequest.builder()
                .customerName(rawName.length() > 120 ? rawName.substring(0, 120) : rawName)
                .phone(rawPhone)
                .note(trimmedNote)
                .customer(currentCustomer)
                .laundryShop(shop)
                .status(ConsultationStatus.PENDING)
                .build();

        ConsultationRequest saved = consultationRequestRepository.save(request);
        return new ApiResponse<>("Gửi yêu cầu đặt dịch vụ thành công! Chuyên viên sẽ liên hệ trong ít phút.", ConsultationResponse.from(saved));
    }

    @Override
    public PagedResponse<ConsultationResponse> getAdminConsultations(int page, int size) {
        Pageable pageable = PaginationUtils.of(page, size, Sort.by("createdAt").descending());
        Page<ConsultationRequest> requestPage = consultationRequestRepository.findAll(pageable);
        return buildPagedResponse(requestPage, "Lấy danh sách yêu cầu tư vấn thành công");
    }

    @Override
    public PagedResponse<ConsultationResponse> getStoreOwnerConsultations(StoreOwner storeOwner, int page, int size) {
        LaundryShop shop = laundryShopRepository.findByStoreOwner(storeOwner);
        if (shop == null) {
            return new PagedResponse<>("Bạn chưa có cửa hàng", null);
        }
        Pageable pageable = PaginationUtils.of(page, size, Sort.by("createdAt").descending());
        Page<ConsultationRequest> requestPage = consultationRequestRepository.findForStoreOwner(shop, pageable);
        return buildPagedResponse(requestPage, "Lấy danh sách yêu cầu tư vấn thành công");
    }

    @Override
    @Transactional
    public ApiResponse<ConsultationResponse> updateStatusByAdmin(Long id, ConsultationStatus status) {
        return updateStatusInternal(id, status, null);
    }

    @Override
    @Transactional
    public ApiResponse<ConsultationResponse> updateStatusByStoreOwner(StoreOwner storeOwner, Long id, ConsultationStatus status) {
        LaundryShop shop = laundryShopRepository.findByStoreOwner(storeOwner);
        if (shop == null) {
            return new ApiResponse<>("Bạn chưa có cửa hàng", null);
        }
        return updateStatusInternal(id, status, shop);
    }

    private ApiResponse<ConsultationResponse> updateStatusInternal(Long id, ConsultationStatus status, LaundryShop storeOwnerShop) {
        if (id == null || status == null) {
            return new ApiResponse<>("Thiếu mã yêu cầu hoặc trạng thái cần cập nhật", null);
        }
        ConsultationRequest request = consultationRequestRepository.findById(id).orElse(null);
        if (request == null) {
            return new ApiResponse<>("Không tìm thấy yêu cầu tư vấn với ID: " + id, null);
        }
        if (storeOwnerShop != null
                && request.getLaundryShop() != null
                && !request.getLaundryShop().getId().equals(storeOwnerShop.getId())) {
            return new ApiResponse<>("Bạn không có quyền cập nhật yêu cầu của cửa hàng khác", null);
        }
        request.setStatus(status);
        request.setUpdatedAt(new Date());
        ConsultationRequest saved = consultationRequestRepository.save(request);
        return new ApiResponse<>("Cập nhật trạng thái yêu cầu tư vấn thành công", ConsultationResponse.from(saved));
    }

    private PagedResponse<ConsultationResponse> buildPagedResponse(Page<ConsultationRequest> requestPage, String message) {
        List<ConsultationResponse> items = requestPage.getContent().stream()
                .map(ConsultationResponse::from)
                .toList();
        Meta<ConsultationResponse> meta = new Meta<>(
                requestPage.getNumber() + 1,
                requestPage.getSize(),
                requestPage.getTotalElements(),
                requestPage.getTotalPages()
        );
        return new PagedResponse<>(message, new PagedData<>(meta, items));
    }
}

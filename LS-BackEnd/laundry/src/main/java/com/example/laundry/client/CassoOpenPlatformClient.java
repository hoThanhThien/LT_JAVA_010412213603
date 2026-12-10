package com.example.laundry.client;

import com.example.laundry.config.CassoOpenProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.*;
import org.springframework.stereotype.Component;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.HttpStatusCodeException;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.server.ResponseStatusException;

import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.atomic.AtomicReference;
import java.util.function.Function;

@Slf4j
@Component
@RequiredArgsConstructor
public class CassoOpenPlatformClient {

    private final RestTemplate restTemplate;
    private final CassoOpenProperties properties;
    private final ObjectMapper objectMapper = new ObjectMapper();

    private final Object tokenLock = new Object();
    private final AtomicReference<CachedToken> cachedToken = new AtomicReference<>();

    private record CachedToken(String accessToken, long expiresAtMillis) {
        boolean isExpiringSoon() {
            return System.currentTimeMillis() >= (expiresAtMillis - 60_000L);
        }
    }

    public String getAccessToken(boolean forceRefresh) {
        CachedToken existing = cachedToken.get();
        if (!forceRefresh && existing != null && !existing.isExpiringSoon()) {
            return existing.accessToken();
        }

        synchronized (tokenLock) {
            CachedToken current = cachedToken.get();
            if (!forceRefresh && current != null && !current.isExpiringSoon()) {
                return current.accessToken();
            }

            String url = properties.getBaseUrl() + "/oauth/token";
            Map<String, String> body = new HashMap<>();
            body.put("app_id", properties.getAppId());
            body.put("app_secret", properties.getAppSecret());

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            HttpEntity<Map<String, String>> entity = new HttpEntity<>(body, headers);

            try {
                ResponseEntity<TokenResponse> response = restTemplate.postForEntity(url, entity, TokenResponse.class);
                TokenResponse payload = response.getBody();
                if (payload == null || payload.getAccessToken() == null || payload.getAccessToken().isBlank()) {
                    throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Không nhận được access token từ Casso Open Platform");
                }
                long ttlMs = payload.getExpiresIn() > 0 ? payload.getExpiresIn() * 1000L : 900_000L;
                CachedToken fresh = new CachedToken(payload.getAccessToken(), System.currentTimeMillis() + ttlMs);
                cachedToken.set(fresh);
                return fresh.accessToken();
            } catch (HttpStatusCodeException ex) {
                throw mapUpstreamException(ex, "Xác thực Casso Open Platform thất bại");
            } catch (ResponseStatusException ex) {
                throw ex;
            } catch (Exception ex) {
                log.error("Failed to fetch Casso Open Platform token", ex);
                throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Không kết nối được tới Casso Open Platform", ex);
            }
        }
    }

    private <T> T executeWithBearer(Function<HttpHeaders, T> call) {
        String token = getAccessToken(false);
        try {
            return call.apply(bearerHeaders(token));
        } catch (HttpClientErrorException.Unauthorized ex) {
            log.info("Casso Open Platform token expired/rejected (401), refreshing token and retrying once");
            String freshToken = getAccessToken(true);
            try {
                return call.apply(bearerHeaders(freshToken));
            } catch (HttpStatusCodeException retryEx) {
                throw mapUpstreamException(retryEx, "Casso Open Platform từ chối truy cập sau khi làm mới token");
            }
        } catch (HttpStatusCodeException ex) {
            throw mapUpstreamException(ex, "Lỗi gọi Casso Open Platform");
        }
    }

    private HttpHeaders bearerHeaders(String token) {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.setBearerAuth(token);
        return headers;
    }

    private ResponseStatusException mapUpstreamException(HttpStatusCodeException ex, String fallbackMessage) {
        String upstreamMsg = null;
        try {
            String raw = ex.getResponseBodyAsString();
            if (raw != null && !raw.isBlank()) {
                JsonNode node = objectMapper.readTree(raw);
                if (node.hasNonNull("message")) {
                    upstreamMsg = node.get("message").asText();
                } else if (node.hasNonNull("desc")) {
                    upstreamMsg = node.get("desc").asText();
                }
            }
        } catch (Exception ignored) {
        }

        int statusCode = ex.getStatusCode().value();
        HttpStatus mappedStatus = switch (statusCode) {
            case 400 -> HttpStatus.BAD_REQUEST;
            case 403 -> HttpStatus.FORBIDDEN;
            case 429 -> HttpStatus.TOO_MANY_REQUESTS;
            default -> HttpStatus.BAD_GATEWAY;
        };
        String message = (upstreamMsg != null && !upstreamMsg.isBlank())
                ? fallbackMessage + ": " + upstreamMsg
                : fallbackMessage + " (HTTP " + statusCode + ")";
        return new ResponseStatusException(mappedStatus, message);
    }

    public PaykitLookupData lookupBankAccount(String bin, String accountNumber) {
        if (bin == null || !bin.trim().matches("^\\d{6}$")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Mã BIN ngân hàng phải gồm đúng 6 chữ số");
        }
        if (accountNumber == null || !accountNumber.trim().matches("^\\d{6,19}$")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Số tài khoản ngân hàng phải gồm 6–19 chữ số");
        }

        String url = properties.getBaseUrl() + "/paykit/v1/lookup";
        Map<String, Object> body = new HashMap<>();
        body.put("bin", Integer.parseInt(bin.trim()));
        body.put("accountNumber", accountNumber.trim());

        PaykitLookupResponse response = executeWithBearer(headers -> {
            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(body, headers);
            return restTemplate.postForObject(url, entity, PaykitLookupResponse.class);
        });

        if (response == null) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Không nhận được phản hồi từ PayKit Lookup");
        }
        if (!"00".equals(response.getCode())) {
            String desc = response.getDesc() != null ? response.getDesc() : "Không tra cứu được thông tin tài khoản";
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, desc);
        }
        if (response.getData() == null || response.getData().getAccountName() == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy tên chủ tài khoản ngân hàng");
        }
        return response.getData();
    }

    public List<DeeplinkApp> listDeeplinkApps(String os) {
        String normalizedOs = "ios".equalsIgnoreCase(os) ? "ios" : "android";
        String url = properties.getBaseUrl() + "/deeplink/v1/apps?os=" + normalizedOs;

        DeeplinkAppsResponse response = executeWithBearer(headers -> {
            HttpEntity<Void> entity = new HttpEntity<>(headers);
            return restTemplate.exchange(url, HttpMethod.GET, entity, DeeplinkAppsResponse.class).getBody();
        });

        if (response == null || response.getFiApps() == null) {
            return Collections.emptyList();
        }
        return response.getFiApps();
    }

    public DeeplinkInfo createDeeplink(String app, String payeeAddress, String payeeName, long amount, String transactionNote, String redirectUrl) {
        if (app == null || app.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Vui lòng chọn ứng dụng ngân hàng");
        }
        if (amount < 1) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Số tiền thanh toán phải tối thiểu 1 VND");
        }

        String sanitizedNote = (transactionNote == null ? "" : transactionNote)
                .replaceAll("[^A-Za-z0-9 ]", "")
                .trim();

        Map<String, Object> body = new HashMap<>();
        body.put("app", app.trim());
        body.put("payeeAddress", payeeAddress);
        if (payeeName != null && !payeeName.isBlank()) {
            body.put("payeeName", payeeName.trim());
        }
        body.put("amount", amount);
        body.put("transactionNote", sanitizedNote);
        body.put("redirectUrl", redirectUrl);

        String url = properties.getBaseUrl() + "/deeplink/v1/create";
        DeeplinkCreateResponse response = executeWithBearer(headers -> {
            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(body, headers);
            return restTemplate.postForObject(url, entity, DeeplinkCreateResponse.class);
        });

        if (response == null || response.getDeeplink() == null || response.getDeeplink().getDeeplinkUrl() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Không thể tạo liên kết thanh toán Deeplink");
        }
        return response.getDeeplink();
    }

    @Data
    public static class TokenResponse {
        @JsonProperty("access_token")
        private String accessToken;
        @JsonProperty("token_type")
        private String tokenType;
        @JsonProperty("expires_in")
        private long expiresIn;
    }

    @Data
    public static class PaykitLookupResponse {
        private String code;
        private String desc;
        private PaykitLookupData data;
    }

    @Data
    public static class PaykitLookupData {
        private String accountName;
    }

    @Data
    public static class DeeplinkAppsResponse {
        private String requestId;
        private List<DeeplinkApp> fiApps;
    }

    @Data
    public static class DeeplinkApp {
        private String app;
        private String appName;
        private String appLogo;
        private String fiName;
        private Integer autofill;
    }

    @Data
    public static class DeeplinkCreateResponse {
        private String requestId;
        private DeeplinkInfo deeplink;
    }

    @Data
    public static class DeeplinkInfo {
        private String requestToken;
        private String deeplinkUrl;
    }
}

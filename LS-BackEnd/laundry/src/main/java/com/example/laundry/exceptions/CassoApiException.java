package com.example.laundry.exceptions;

import lombok.Getter;
import org.springframework.http.HttpStatus;

@Getter
public class CassoApiException extends RuntimeException {
    private final HttpStatus httpStatus;
    private final String errorCode;
    private final String upstreamMessage;

    public CassoApiException(HttpStatus httpStatus, String errorCode, String message) {
        this(httpStatus, errorCode, message, null);
    }

    public CassoApiException(HttpStatus httpStatus, String errorCode, String message, String upstreamMessage) {
        super(message);
        this.httpStatus = httpStatus != null ? httpStatus : HttpStatus.BAD_GATEWAY;
        this.errorCode = errorCode != null ? errorCode : "CASSO_ERROR";
        this.upstreamMessage = upstreamMessage;
    }
}

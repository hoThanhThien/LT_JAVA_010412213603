package com.example.laundry.config;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

@Data
@Configuration
@ConfigurationProperties(prefix = "casso.open")
public class CassoOpenProperties {
    private String baseUrl = "https://openapi.casso.vn";
    private String appId = "trial-app_3c1e7aa6dabfbc3b9e51517e";
    private String appSecret = "sec_JNc1O6gF313FJOiG6IfejyTcVkc7G3xI";
    private String accounts = "";
    private String accountsId = "";
}

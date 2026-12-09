package com.farmguard.api;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class FarmGuardApplication {
    public static void main(String[] args) {
        SpringApplication.run(FarmGuardApplication.class, args);
    }
}

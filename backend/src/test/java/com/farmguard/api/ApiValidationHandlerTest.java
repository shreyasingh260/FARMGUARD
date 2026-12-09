package com.farmguard.api;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.Test;
import org.springframework.dao.DataAccessResourceFailureException;
import org.springframework.http.HttpStatus;

class ApiValidationHandlerTest {
    private final ApiValidationHandler handler = new ApiValidationHandler();

    @Test
    void databaseFailureReturnsRetryableServiceUnavailableResponse() {
        var response = handler.handleDatabaseFailure(
                new DataAccessResourceFailureException("Prototype database unavailable."));

        assertEquals(HttpStatus.SERVICE_UNAVAILABLE, response.getStatusCode());
        assertEquals("Assessment history is temporarily unavailable. Please retry.",
                response.getBody().get("message"));
    }
}

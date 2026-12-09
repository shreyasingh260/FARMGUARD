package com.farmguard.api;

public record AdvisoryResponse(
        AdvisoryContent advisory,
        String source,
        String notice
) {
}

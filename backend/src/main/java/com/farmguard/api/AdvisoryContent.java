package com.farmguard.api;

import java.util.List;

public record AdvisoryContent(
        String summary,
        List<String> actions,
        String monitor,
        String consult,
        String uncertainty
) {
}

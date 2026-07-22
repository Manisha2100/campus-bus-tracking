package com.campusbus.dto;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class LocationPayload {
    private Double latitude;
    private Double longitude;
    private Long busId;
    private LocalDateTime timestamp = LocalDateTime.now();
}

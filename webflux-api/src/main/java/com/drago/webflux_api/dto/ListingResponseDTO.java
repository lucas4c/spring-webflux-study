package com.drago.webflux_api.dto;

import com.drago.webflux_api.model.TransmissionType;
import java.math.BigDecimal;
import java.time.LocalDateTime;

public record ListingResponseDTO(
    Long id,
    String title,
    BigDecimal price,
    String photoUrl,
    CarDetails car,
    SellerDetails seller,
    LocalDateTime createdAt
) {
    public record CarDetails(
        Long id,
        String brand,
        String model,
        String version,
        Integer year,
        String color,
        TransmissionType transmission,
        String transmissionLabel
    ) {}

    public record SellerDetails(
        Long id,
        String firstName,
        String lastName,
        String email,
        String phone
    ) {}
}
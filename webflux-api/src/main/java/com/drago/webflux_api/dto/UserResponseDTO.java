package com.drago.webflux_api.dto;

import java.time.LocalDateTime;

public record UserResponseDTO(
    Long id,
    String firstName,
    String lastName,
    String email,
    String phone,
    LocalDateTime createdAt
) {}
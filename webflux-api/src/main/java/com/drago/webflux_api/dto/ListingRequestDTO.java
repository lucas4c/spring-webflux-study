package com.drago.webflux_api.dto;

import com.drago.webflux_api.model.TransmissionType;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;

public record ListingRequestDTO(
    @NotBlank(message = "Título é obrigatório")
    String title,

    @NotNull(message = "Preço é obrigatório")
    @DecimalMin(value = "0.01", message = "Preço deve ser maior que zero")
    BigDecimal price,

    @NotNull(message = "Dados do carro são obrigatórios")
    @Valid
    CarPayload car
) {
    public record CarPayload(
        @NotBlank(message = "Marca é obrigatória")
        String brand,

        @NotBlank(message = "Modelo é obrigatório")
        String model,

        @NotBlank(message = "Versão é obrigatória")
        String version,

        @NotNull(message = "Ano é obrigatório")
        @Min(value = 1900, message = "Ano inválido")
        @Max(value = 2030, message = "Ano inválido")
        Integer year,

        @NotBlank(message = "Cor é obrigatória")
        String color,

        @NotNull(message = "Câmbio é obrigatório")
        TransmissionType transmission
    ) {}
}
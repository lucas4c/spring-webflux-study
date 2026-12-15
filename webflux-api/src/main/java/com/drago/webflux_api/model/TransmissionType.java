package com.drago.webflux_api.model;

import com.fasterxml.jackson.annotation.JsonCreator;

public enum TransmissionType {
    CVT("CVT"),
    INVERSOR_DE_TORQUE("Inversor de Torque"),
    MANUAL("Manual"),
    DCT("DCT");

    private final String label;

    TransmissionType(String label) {
        this.label = label;
    }

    public String getLabel() {
        return label;
    }

    @JsonCreator
    public static TransmissionType fromValue(String value) {
        if (value == null) return null;
        String normalized = value.trim().toUpperCase().replace(" ", "_");
        for (TransmissionType type : values()) {
            if (type.name().equals(normalized) || type.label.equalsIgnoreCase(value.trim())) {
                return type;
            }
        }
        throw new IllegalArgumentException("Tipo de câmbio inválido: " + value);
    }
}
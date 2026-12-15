package com.drago.webflux_api.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Table;

@Table("cars")
public class Car {

    @Id
    private Long id;
    private String brand;
    private String model;
    private String version;
    private Integer year;
    private String color;
    private TransmissionType transmission;

    public Car() {}

    public Car(String brand, String model, String version, Integer year, String color, TransmissionType transmission) {
        this.brand = brand;
        this.model = model;
        this.version = version;
        this.year = year;
        this.color = color;
        this.transmission = transmission;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getBrand() { return brand; }
    public void setBrand(String brand) { this.brand = brand; }
    public String getModel() { return model; }
    public void setModel(String model) { this.model = model; }
    public String getVersion() { return version; }
    public void setVersion(String version) { this.version = version; }
    public Integer getYear() { return year; }
    public void setYear(Integer year) { this.year = year; }
    public String getColor() { return color; }
    public void setColor(String color) { this.color = color; }
    public TransmissionType getTransmission() { return transmission; }
    public void setTransmission(TransmissionType transmission) { this.transmission = transmission; }
}
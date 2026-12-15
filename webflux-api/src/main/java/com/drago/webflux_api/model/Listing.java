package com.drago.webflux_api.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Column;
import org.springframework.data.relational.core.mapping.Table;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Table("listings")
public class Listing {

    @Id
    private Long id;
    private String title;
    private BigDecimal price;

    @Column("seller_id")
    private Long sellerId;

    @Column("car_id")
    private Long carId;

    @Column("photo_data")
    private byte[] photoData;

    @Column("photo_content_type")
    private String photoContentType;

    @Column("created_at")
    private LocalDateTime createdAt;

    public Listing() {}

    public Listing(String title, BigDecimal price, Long sellerId, Long carId, byte[] photoData, String photoContentType) {
        this.title = title;
        this.price = price;
        this.sellerId = sellerId;
        this.carId = carId;
        this.photoData = photoData;
        this.photoContentType = photoContentType;
        this.createdAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public BigDecimal getPrice() { return price; }
    public void setPrice(BigDecimal price) { this.price = price; }
    public Long getSellerId() { return sellerId; }
    public void setSellerId(Long sellerId) { this.sellerId = sellerId; }
    public Long getCarId() { return carId; }
    public void setCarId(Long carId) { this.carId = carId; }
    public byte[] getPhotoData() { return photoData; }
    public void setPhotoData(byte[] photoData) { this.photoData = photoData; }
    public String getPhotoContentType() { return photoContentType; }
    public void setPhotoContentType(String photoContentType) { this.photoContentType = photoContentType; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
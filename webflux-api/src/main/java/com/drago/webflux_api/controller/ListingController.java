package com.drago.webflux_api.controller;

import com.drago.webflux_api.dto.ListingRequestDTO;
import com.drago.webflux_api.dto.ListingResponseDTO;
import com.drago.webflux_api.service.ListingService;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.validation.ConstraintViolation;
import jakarta.validation.Validator;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.http.codec.multipart.FilePart;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;
import java.security.Principal;
import java.time.Duration;
import java.util.Set;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/listings")
public class ListingController {

    private final ListingService listingService;
    private final ObjectMapper objectMapper = new ObjectMapper();
    private final Validator validator;

    public ListingController(ListingService listingService, Validator validator) {
        this.listingService = listingService;
        this.validator = validator;
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public Mono<ListingResponseDTO> create(
        @RequestPart("data") String rawData,
        @RequestPart(value = "photo", required = false) FilePart photo,
        Mono<Principal> principal
    ) {
        ListingRequestDTO dto;
        try {
            dto = objectMapper.readValue(rawData, ListingRequestDTO.class);
        } catch (Exception e) {
            return Mono.error(new ResponseStatusException(HttpStatus.BAD_REQUEST, "JSON inválido: " + e.getMessage()));
        }

        Set<ConstraintViolation<ListingRequestDTO>> violations = validator.validate(dto);
        if (!violations.isEmpty()) {
            String message = violations.stream()
                .map(ConstraintViolation::getMessage)
                .collect(Collectors.joining(", "));
            return Mono.error(new ResponseStatusException(HttpStatus.BAD_REQUEST, message));
        }

        return principal.flatMap(p -> listingService.create(dto, photo, p.getName()));
    }

    @GetMapping
    public Flux<ListingResponseDTO> listAll() {
        return listingService.findAll();
    }

    @GetMapping("/{id}/photo")
    public Mono<ResponseEntity<byte[]>> getPhoto(@PathVariable Long id) {
        return listingService.findById(id)
            .flatMap(listing -> {
                if (listing.getPhotoData() == null || listing.getPhotoContentType() == null) {
                    return Mono.just(ResponseEntity.notFound().build());
                }
                return Mono.just(
                    ResponseEntity.ok()
                        .contentType(MediaType.parseMediaType(listing.getPhotoContentType()))
                        .cacheControl(CacheControl.maxAge(Duration.ofHours(1)))
                        .body(listing.getPhotoData())
                );
            });
    }

    @GetMapping("/{id}")
    public Mono<ListingResponseDTO> getById(@PathVariable Long id) {
        return listingService.findDetailsById(id);
    }
}
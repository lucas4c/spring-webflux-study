package com.drago.webflux_api.repository;

import com.drago.webflux_api.model.Listing;

import org.springframework.data.repository.reactive.ReactiveCrudRepository;
import reactor.core.publisher.Flux;

public interface ListingRepository extends ReactiveCrudRepository<Listing, Long> {
    Flux<Listing> findAllByOrderByCreatedAtDesc();
}
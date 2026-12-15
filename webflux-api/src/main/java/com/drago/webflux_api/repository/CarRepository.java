package com.drago.webflux_api.repository;

import com.drago.webflux_api.model.Car;
import org.springframework.data.repository.reactive.ReactiveCrudRepository;

public interface CarRepository extends ReactiveCrudRepository<Car, Long> {}
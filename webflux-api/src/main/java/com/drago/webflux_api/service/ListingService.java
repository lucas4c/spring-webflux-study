package com.drago.webflux_api.service;

import com.drago.webflux_api.dto.ListingRequestDTO;
import com.drago.webflux_api.dto.ListingResponseDTO;
import com.drago.webflux_api.model.Car;
import com.drago.webflux_api.model.Listing;
import com.drago.webflux_api.model.User;
import com.drago.webflux_api.repository.CarRepository;
import com.drago.webflux_api.repository.ListingRepository;
import com.drago.webflux_api.repository.UserRepository;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.SerializationFeature;
import org.springframework.core.io.buffer.DataBufferUtils;
import org.springframework.data.redis.core.ReactiveStringRedisTemplate;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.codec.multipart.FilePart;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

import java.time.Duration;
import java.util.List;

@Service
public class ListingService {

    private static final String ALL_LISTINGS_CACHE_KEY = "listings:all";
    private static final String DETAIL_CACHE_PREFIX = "listings:detail:";
    private static final Duration CACHE_TTL = Duration.ofMinutes(10);

    private final ListingRepository listingRepository;
    private final CarRepository carRepository;
    private final UserRepository userRepository;
    private final ReactiveStringRedisTemplate redisTemplate;
    private final ObjectMapper objectMapper;

    public ListingService(
        ListingRepository listingRepository,
        CarRepository carRepository,
        UserRepository userRepository,
        ReactiveStringRedisTemplate redisTemplate
    ) {
        this.listingRepository = listingRepository;
        this.carRepository = carRepository;
        this.userRepository = userRepository;
        this.redisTemplate = redisTemplate;
        this.objectMapper = new ObjectMapper()
            .findAndRegisterModules()
            .disable(SerializationFeature.WRITE_DATES_AS_TIMESTAMPS);
    }

    private record PhotoPayload(byte[] bytes, String contentType) {}

    @Transactional
    public Mono<ListingResponseDTO> create(ListingRequestDTO dto, FilePart photoPart, String sellerEmail) {
        Mono<PhotoPayload> photoMono = (photoPart == null)
            ? Mono.just(new PhotoPayload(null, null))
            : DataBufferUtils.join(photoPart.content())
                .map(buffer -> {
                    byte[] bytes = new byte[buffer.readableByteCount()];
                    buffer.read(bytes);
                    DataBufferUtils.release(buffer);
                    MediaType mediaType = photoPart.headers().getContentType();
                    String contentType = (mediaType != null) ? mediaType.toString() : "image/jpeg";
                    return new PhotoPayload(bytes, contentType);
                });

        return userRepository.findByEmail(sellerEmail)
            .switchIfEmpty(Mono.error(new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Vendedor não encontrado")))
            .zipWith(photoMono)
            .flatMap(tuple -> {
                User seller = tuple.getT1();
                PhotoPayload photo = tuple.getT2();

                Car car = new Car(
                    dto.car().brand(),
                    dto.car().model(),
                    dto.car().version(),
                    dto.car().year(),
                    dto.car().color(),
                    dto.car().transmission()
                );

                return carRepository.save(car)
                    .flatMap(savedCar -> {
                        Listing listing = new Listing(
                            dto.title(),
                            dto.price(),
                            seller.getId(),
                            savedCar.getId(),
                            photo.bytes(),
                            photo.contentType()
                        );
                        return listingRepository.save(listing)
                            .map(savedListing -> toResponseDTO(savedListing, savedCar, seller))
                            .flatMap(responseDto ->
                                redisTemplate.delete(ALL_LISTINGS_CACHE_KEY)
                                    .onErrorReturn(0L)
                                    .thenReturn(responseDto)
                            );
                    });
            });
    }

    public Flux<ListingResponseDTO> findAll() {
        return redisTemplate.opsForValue().get(ALL_LISTINGS_CACHE_KEY)
            .flatMapMany(json -> {
                try {
                    List<ListingResponseDTO> cached = objectMapper.readValue(json, new TypeReference<>() {});
                    return Flux.fromIterable(cached);
                } catch (Exception e) {
                    return Flux.empty();
                }
            })
            .onErrorResume(e -> Flux.empty())
            .switchIfEmpty(
                fetchAllFromDb()
                    .collectList()
                    .flatMap(list -> {
                        try {
                            String json = objectMapper.writeValueAsString(list);
                            return redisTemplate.opsForValue()
                                .set(ALL_LISTINGS_CACHE_KEY, json, CACHE_TTL)
                                .onErrorReturn(false)
                                .thenReturn(list);
                        } catch (Exception e) {
                            return Mono.just(list);
                        }
                    })
                    .flatMapMany(Flux::fromIterable)
            );
    }

    public Mono<ListingResponseDTO> findDetailsById(Long id) {
        String key = DETAIL_CACHE_PREFIX + id;

        return redisTemplate.opsForValue().get(key)
            .flatMap(json -> {
                try {
                    return Mono.just(objectMapper.readValue(json, ListingResponseDTO.class));
                } catch (Exception e) {
                    return Mono.empty();
                }
            })
            .onErrorResume(e -> Mono.empty())
            .switchIfEmpty(
                fetchDetailsFromDb(id)
                    .flatMap(dto -> {
                        try {
                            String json = objectMapper.writeValueAsString(dto);
                            return redisTemplate.opsForValue()
                                .set(key, json, CACHE_TTL)
                                .onErrorReturn(false)
                                .thenReturn(dto);
                        } catch (Exception e) {
                            return Mono.just(dto);
                        }
                    })
            );
    }

    public Mono<Listing> findById(Long id) {
        return listingRepository.findById(id)
            .switchIfEmpty(Mono.error(new ResponseStatusException(HttpStatus.NOT_FOUND, "Anúncio não encontrado")));
    }

    private Flux<ListingResponseDTO> fetchAllFromDb() {
        return listingRepository.findAllByOrderByCreatedAtDesc()
            .flatMap(listing -> Mono.zip(
                carRepository.findById(listing.getCarId()),
                userRepository.findById(listing.getSellerId())
            ).map(tuple -> toResponseDTO(listing, tuple.getT1(), tuple.getT2())));
    }

    private Mono<ListingResponseDTO> fetchDetailsFromDb(Long id) {
        return listingRepository.findById(id)
            .switchIfEmpty(Mono.error(new ResponseStatusException(HttpStatus.NOT_FOUND, "Anúncio não encontrado")))
            .flatMap(listing -> Mono.zip(
                carRepository.findById(listing.getCarId()),
                userRepository.findById(listing.getSellerId())
            ).map(tuple -> toResponseDTO(listing, tuple.getT1(), tuple.getT2())));
    }

    private ListingResponseDTO toResponseDTO(Listing listing, Car car, User seller) {
        String photoUrl = (listing.getPhotoContentType() != null)
            ? "http://localhost:8080/api/listings/" + listing.getId() + "/photo"
            : null;

        return new ListingResponseDTO(
            listing.getId(),
            listing.getTitle(),
            listing.getPrice(),
            photoUrl,
            new ListingResponseDTO.CarDetails(
                car.getId(),
                car.getBrand(),
                car.getModel(),
                car.getVersion(),
                car.getYear(),
                car.getColor(),
                car.getTransmission(),
                car.getTransmission().getLabel()
            ),
            new ListingResponseDTO.SellerDetails(
                seller.getId(),
                seller.getFirstName(),
                seller.getLastName(),
                seller.getEmail(),
                seller.getPhone()
            ),
            listing.getCreatedAt()
        );
    }
}
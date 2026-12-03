
package com.example.auto_service.controller;

import com.example.auto_service.entity.Booking;
import com.example.auto_service.entity.MechanicReview;
import com.example.auto_service.repository.BookingRepository;
import com.example.auto_service.repository.MechanicReviewRepository;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;
import java.util.LinkedHashMap;
import java.util.ArrayList;

@RestController
@RequestMapping("/api/reviews")
public class ReviewController {

    private final MechanicReviewRepository reviewRepository;
    private final BookingRepository bookingRepository;

    public ReviewController(
            MechanicReviewRepository reviewRepository,
            BookingRepository bookingRepository
    ) {
        this.reviewRepository = reviewRepository;
        this.bookingRepository = bookingRepository;
    }

    public record ReviewRequest(
        Long bookingId,
        Integer rating,
        String comment
    ) {}

    public record ReviewResult(
        int rating,
        String comment
    ) {}

    public record MechanicSummary(
        String mechanicName,
        long reviewCount,
        double averageRating,
        List<ReviewResult> reviews
    ) {}

    private void requireRole(Authentication auth, String role) {
        if (auth == null || !auth.isAuthenticated() ||
            auth.getAuthorities().stream().noneMatch(
                a -> a.getAuthority().equals(role)
            )) {
            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN, "Access denied"
            );
        }
    }

    // Customer submits a review
    @PostMapping
    public ResponseEntity<ReviewResult> createReview(
            @RequestBody ReviewRequest request,
            Authentication authentication
    ) {
        requireRole(authentication, "ROLE_CUSTOMER");

        if (request.bookingId() == null ||
            request.rating() == null ||
            request.rating() < 1 ||
            request.rating() > 5) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Valid booking ID and rating (1-5) required"
            );
        }

        Booking booking = bookingRepository.findById(request.bookingId())
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Booking not found"
            ));

        // Only the booking owner can submit a review
        if (!authentication.getName().equals(booking.getCustomerPhone())) {
            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN, "Not your booking"
            );
        }

        if (!"Completed".equals(booking.getStatus())) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Only completed bookings can be reviewed"
            );
        }

        if (booking.getMechanic() == null ||
            booking.getMechanic().isBlank()) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "No mechanic assigned to this booking"
            );
        }

        if (reviewRepository.existsByBookingId(booking.getId())) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT, "Already reviewed"
            );
        }

        String comment = request.comment() == null
            ? ""
            : request.comment().trim();

        if (comment.length() > 2000) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST, "Comment is too long"
            );
        }

        MechanicReview review = new MechanicReview();
        review.setBookingId(booking.getId());
        review.setMechanicName(booking.getMechanic());
        review.setRating(request.rating());
        review.setComment(comment);

        try {
            reviewRepository.saveAndFlush(review);
        } catch (DataIntegrityViolationException ex) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Review already exists or could not be saved"
            );
        }

        return ResponseEntity.status(HttpStatus.CREATED)
            .body(new ReviewResult(review.getRating(), review.getComment()));
    }

    // Customer sees which own bookings are reviewed
    @GetMapping("/my")
    public List<Long> getMyReviewedBookingIds(Authentication authentication) {
        requireRole(authentication, "ROLE_CUSTOMER");

        return bookingRepository
            .findByCustomerPhoneOrderByIdDesc(authentication.getName())
            .stream()
            .map(Booking::getId)
            .filter(reviewRepository::existsByBookingId)
            .toList();
    }

    // Admin sees anonymous mechanic statistics and comments
    @GetMapping("/admin")
    public List<MechanicSummary> getAdminReviews(
            Authentication authentication
    ) {
        requireRole(authentication, "ROLE_ADMIN");

        Map<String, List<MechanicReview>> grouped = new LinkedHashMap<>();

        for (MechanicReview review : reviewRepository.findAll()) {
            grouped.computeIfAbsent(
                review.getMechanicName(),
                key -> new ArrayList<>()
            ).add(review);
        }

        List<MechanicSummary> result = new ArrayList<>();

        for (Map.Entry<String, List<MechanicReview>> entry : grouped.entrySet()) {
            List<MechanicReview> reviews = entry.getValue();

            double average = reviews.stream()
                .mapToInt(MechanicReview::getRating)
                .average()
                .orElse(0.0);

            List<ReviewResult> anonymousReviews = reviews.stream()
                .map(r -> new ReviewResult(r.getRating(), r.getComment()))
                .toList();

            result.add(new MechanicSummary(
                entry.getKey(),
                reviews.size(),
                Math.round(average * 10.0) / 10.0,
                anonymousReviews
            ));
        }

        return result;
    }
}

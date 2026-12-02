package com.example.auto_service.controller;

import com.example.auto_service.entity.Booking;
import com.example.auto_service.repository.BookingRepository;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.time.LocalDateTime;
import org.springframework.security.core.Authentication;


import java.util.List;

@RestController
@RequestMapping("/api/bookings")
@CrossOrigin(
    origins = "*",
    allowedHeaders = "*",
    methods = {
        RequestMethod.GET,
        RequestMethod.POST,
        RequestMethod.PUT,
        RequestMethod.DELETE,
        RequestMethod.OPTIONS
    }
)
public class BookingController {

    private final BookingRepository repository;

    public BookingController(BookingRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public List<Booking> getAllBookings() {
        return repository.findAll();
    }

    @PostMapping
    public Booking createBooking(
            @RequestBody Booking booking,
            Authentication authentication
    ) {
        if (authentication == null ||
            !authentication.isAuthenticated()) {
            throw new ResponseStatusException(
                HttpStatus.UNAUTHORIZED,
                "Please log in before booking"
            );
        }

        boolean isCustomer = authentication.getAuthorities()
            .stream()
            .anyMatch(role ->
                role.getAuthority().equals("ROLE_CUSTOMER")
            );

        if (!isCustomer) {
            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "Only customers can create bookings"
            );
        }

        // Always use the phone number from the authenticated session
        booking.setCustomerPhone(authentication.getName());

        // New bookings always start as Pending
        booking.setStatus("Pending");

        // Prevent customers assigning mechanics or setting repair timestamps
        booking.setMechanic(null);
        booking.setStartedAt(null);
        booking.setCompletedAt(null);

        return repository.save(booking);
    }

    @PostMapping("/{id}/cancel")
    public Booking cancelBooking(
            @PathVariable Long id,
            Authentication authentication
    ) {
        Booking booking = repository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Booking not found"
            ));

        if (authentication == null ||
            !authentication.isAuthenticated()) {
            throw new ResponseStatusException(
                HttpStatus.UNAUTHORIZED,
                "Login required"
            );
        }

        boolean isAdmin = authentication.getAuthorities()
            .stream()
            .anyMatch(role ->
                role.getAuthority().equals("ROLE_ADMIN")
            );

        boolean isOwner = authentication.getName()
            .equals(booking.getCustomerPhone());

        if (!isAdmin && !isOwner) {
            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "You cannot cancel this booking"
            );
        }

        if (!"Pending".equals(booking.getStatus())) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Only pending bookings can be cancelled"
            );
        }

        booking.setStatus("Cancelled");

        return repository.save(booking);
    }

    
    @PostMapping("/{id}/complete")
    public ResponseEntity<?> completeBooking(@PathVariable Long id) {

        Booking booking = repository.findById(id).orElse(null);

        if (booking == null) {
            return ResponseEntity.notFound().build();
        }

        if (!"In Progress".equals(booking.getStatus())) {
            return ResponseEntity.badRequest()
                    .body("Repair must be started first");
        }

        booking.setStatus("Completed");
        booking.setCompletedAt(LocalDateTime.now());

        return ResponseEntity.ok(repository.save(booking));
    }


    @PutMapping("/{id}/assign")
    public Booking assignMechanic(
            @PathVariable Long id,
            @RequestParam String mechanic
    ) {

        Booking booking = repository.findById(id).orElseThrow();

        booking.setMechanic(mechanic);

        booking.setStatus("Assigned");

        return repository.save(booking);
    }

     @GetMapping("/my")
    public List<Booking> getMyBookings(Authentication authentication) {
        return repository.findByCustomerPhoneOrderByIdDesc(
            authentication.getName()
        );
    }

    @GetMapping("/{id}")
    public Booking getBookingById(@PathVariable Long id) {
        return repository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Booking not found"
            ));
    }

    @PutMapping("/{id}/start")
    public ResponseEntity<?> startRepair(@PathVariable Long id) {

        Booking booking = repository.findById(id).orElse(null);

        if (booking == null) {
            return ResponseEntity.notFound().build();
        }

        if (!"Assigned".equals(booking.getStatus())) {
            return ResponseEntity.badRequest()
                    .body("Booking must be assigned first");
        }

        booking.setStatus("In Progress");
        booking.setStartedAt(LocalDateTime.now());
        booking.setCompletedAt(null);

        return ResponseEntity.ok(repository.save(booking));
    }

   

}

package com.example.auto_service.controller;

import com.example.auto_service.entity.ServiceItem;
import com.example.auto_service.repository.ServiceItemRepository;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/services")
public class ServiceItemController {

    private final ServiceItemRepository repository;

    public ServiceItemController(ServiceItemRepository repository) {
        this.repository = repository;
    }

    // Anyone can view services
    @GetMapping
    public List<ServiceItem> getAllServices() {
        return repository.findAll();
    }

    // Admin: add service
    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ServiceItem createService(@RequestBody ServiceItem serviceItem) {
        validateService(serviceItem);

        serviceItem.setId(null);

        return repository.save(serviceItem);
    }

    // Admin: update service
    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/{id}")
    public ServiceItem updateService(
            @PathVariable Long id,
            @RequestBody ServiceItem updated
    ) {
        validateService(updated);

        ServiceItem existing = repository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Service not found"
            ));

        existing.setName(updated.getName().trim());
        existing.setDescription(updated.getDescription());
        existing.setPrice(updated.getPrice());
        existing.setImageUrl(updated.getImageUrl());

        return repository.save(existing);
    }

    // Admin: delete service
    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteService(@PathVariable Long id) {
        ServiceItem existing = repository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Service not found"
            ));

        repository.delete(existing);
    }

    private void validateService(ServiceItem service) {
        if (service.getName() == null ||
            service.getName().isBlank()) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Service name is required"
            );
        }

        if (service.getPrice() == null ||
            !Double.isFinite(service.getPrice()) ||
            service.getPrice() < 0) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Price must be zero or greater"
            );
        }
    }
}


package com.example.auto_service.repository;

import com.example.auto_service.entity.MechanicReview;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface MechanicReviewRepository extends JpaRepository<MechanicReview, Long> {

    boolean existsByBookingId(Long bookingId);

    List<MechanicReview> findByMechanicName(String mechanicName);
}

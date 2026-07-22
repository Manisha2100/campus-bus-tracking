package com.campusbus.repository;

import com.campusbus.entity.Trip;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface TripRepository extends JpaRepository<Trip, Long> {
    List<Trip> findByStatus(Trip.TripStatus status);
    List<Trip> findByDriver_UserId(Long driverId);
    List<Trip> findByBus_BusId(Long busId);
}

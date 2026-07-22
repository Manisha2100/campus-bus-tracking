package com.campusbus.repository;

import com.campusbus.entity.Bus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface BusRepository extends JpaRepository<Bus, Long> {
    Optional<Bus> findByDriver_UserId(Long driverId);
}

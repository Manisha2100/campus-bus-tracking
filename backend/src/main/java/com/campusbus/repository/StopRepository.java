package com.campusbus.repository;

import com.campusbus.entity.Stop;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface StopRepository extends JpaRepository<Stop, Long> {
    List<Stop> findByRouteRouteIdOrderBySequenceNoAsc(Long routeId);
}

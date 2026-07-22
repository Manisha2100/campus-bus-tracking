package com.campusbus.repository;

import com.campusbus.entity.LocationLog;
import org.springframework.data.jpa.repository.JpaRepository;

public interface LocationLogRepository extends JpaRepository<LocationLog, Long> {
}

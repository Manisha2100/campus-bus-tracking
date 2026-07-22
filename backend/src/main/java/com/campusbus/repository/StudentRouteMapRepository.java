package com.campusbus.repository;

import com.campusbus.entity.StudentRouteMap;
import com.campusbus.entity.StudentRouteMapId;
import org.springframework.data.jpa.repository.JpaRepository;

public interface StudentRouteMapRepository extends JpaRepository<StudentRouteMap, StudentRouteMapId> {
}

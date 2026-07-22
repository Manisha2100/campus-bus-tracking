package com.campusbus.controller;

import com.campusbus.entity.Route;
import com.campusbus.entity.Stop;
import com.campusbus.service.RouteService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/routes")
@CrossOrigin(origins = "*")
public class RouteController {

    @Autowired
    private RouteService routeService;

    @GetMapping
    public List<Route> getAllRoutes() {
        return routeService.getAllRoutes();
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public Route createRoute(@RequestBody Route route) {
        return routeService.createRoute(route);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Route> getRouteById(@PathVariable Long id) {
        return routeService.getRouteById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> deleteRoute(@PathVariable Long id) {
        routeService.deleteRoute(id);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/{id}/stops")
    public List<Stop> getStopsByRoute(@PathVariable Long id) {
        return routeService.getStopsForRoute(id);
    }

    @PostMapping("/{id}/stops")
    @PreAuthorize("hasRole('ADMIN')")
    public Stop addStopToRoute(@PathVariable Long id, @RequestBody Stop stop) {
        return routeService.addStopToRoute(id, stop);
    }

    @DeleteMapping("/{routeId}/stops/{stopId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> deleteStop(@PathVariable Long routeId, @PathVariable Long stopId) {
        routeService.deleteStop(stopId);
        return ResponseEntity.ok().build();
    }
}

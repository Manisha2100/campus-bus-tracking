package com.campusbus.controller;

import com.campusbus.entity.Trip;
import com.campusbus.service.TripService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/trips")
@CrossOrigin(origins = "*")
public class TripController {

    @Autowired
    private TripService tripService;

    @PostMapping("/start")
    @PreAuthorize("hasAnyRole('DRIVER', 'ADMIN')")
    public Trip startTrip(@RequestParam Long busId) {
        UserDetails userDetails = (UserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        return tripService.startTrip(busId, userDetails.getUsername());
    }

    @PostMapping("/{id}/end")
    @PreAuthorize("hasAnyRole('DRIVER', 'ADMIN')")
    public Trip endTrip(@PathVariable Long id) {
        return tripService.endTrip(id);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Trip> getTrip(@PathVariable Long id) {
        return tripService.getTrip(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/history")
    @PreAuthorize("hasRole('ADMIN')")
    public List<Trip> getTripHistory() {
        return tripService.getTripHistory();
    }
}

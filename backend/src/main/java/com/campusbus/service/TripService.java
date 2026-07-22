package com.campusbus.service;

import com.campusbus.entity.Bus;
import com.campusbus.entity.Trip;
import com.campusbus.entity.User;
import com.campusbus.repository.BusRepository;
import com.campusbus.repository.TripRepository;
import com.campusbus.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class TripService {

    @Autowired
    private TripRepository tripRepository;

    @Autowired
    private BusRepository busRepository;

    @Autowired
    private UserRepository userRepository;

    public Trip startTrip(Long busId, String driverEmail) {
        Bus bus = busRepository.findById(busId).orElseThrow();
        User driver = userRepository.findByEmail(driverEmail).orElseThrow();

        Trip trip = new Trip();
        trip.setBus(bus);
        trip.setDriver(driver);
        trip.setStartTime(LocalDateTime.now());
        trip.setStatus(Trip.TripStatus.ACTIVE);
        
        return tripRepository.save(trip);
    }

    public Trip endTrip(Long tripId) {
        Trip trip = tripRepository.findById(tripId).orElseThrow();
        trip.setEndTime(LocalDateTime.now());
        trip.setStatus(Trip.TripStatus.COMPLETED);
        return tripRepository.save(trip);
    }

    public Optional<Trip> getTrip(Long tripId) {
        return tripRepository.findById(tripId);
    }

    public List<Trip> getTripHistory() {
        return tripRepository.findAll(); // Simplified for now
    }
}

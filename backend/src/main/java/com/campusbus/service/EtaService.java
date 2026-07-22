package com.campusbus.service;

import com.campusbus.entity.Stop;
import com.campusbus.repository.StopRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class EtaService {

    @Autowired
    private StopRepository stopRepository;

    // Haversine formula to calculate distance between two coordinates
    private double calculateDistance(double lat1, double lon1, double lat2, double lon2) {
        final int R = 6371; // Radius of the earth in km
        double latDistance = Math.toRadians(lat2 - lat1);
        double lonDistance = Math.toRadians(lon2 - lon1);
        double a = Math.sin(latDistance / 2) * Math.sin(latDistance / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                * Math.sin(lonDistance / 2) * Math.sin(lonDistance / 2);
        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c; // distance in km
    }

    public double calculateEta(Long busId, Long stopId, double currentLat, double currentLon) {
        Stop stop = stopRepository.findById(stopId).orElseThrow();
        double distanceKm = calculateDistance(currentLat, currentLon, stop.getLatitude(), stop.getLongitude());
        
        // Assume average speed of 30 km/h in campus traffic
        double speedKmh = 30.0;
        
        // Time = Distance / Speed. Return time in minutes
        return (distanceKm / speedKmh) * 60.0;
    }
}

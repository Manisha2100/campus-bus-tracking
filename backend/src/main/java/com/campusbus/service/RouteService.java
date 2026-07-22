package com.campusbus.service;

import com.campusbus.entity.Route;
import com.campusbus.entity.Stop;
import com.campusbus.repository.RouteRepository;
import com.campusbus.repository.StopRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class RouteService {

    @Autowired
    private RouteRepository routeRepository;

    @Autowired
    private StopRepository stopRepository;

    public List<Route> getAllRoutes() {
        return routeRepository.findAll();
    }

    public Optional<Route> getRouteById(Long id) {
        return routeRepository.findById(id);
    }

    public Route createRoute(Route route) {
        return routeRepository.save(route);
    }

    public void deleteRoute(Long id) {
        routeRepository.deleteById(id);
    }

    public List<Stop> getStopsForRoute(Long routeId) {
        return stopRepository.findByRouteRouteIdOrderBySequenceNoAsc(routeId);
    }

    public Stop addStopToRoute(Long routeId, Stop stop) {
        Route route = routeRepository.findById(routeId).orElseThrow();
        stop.setRoute(route);
        return stopRepository.save(stop);
    }

    public void deleteStop(Long stopId) {
        stopRepository.deleteById(stopId);
    }
}

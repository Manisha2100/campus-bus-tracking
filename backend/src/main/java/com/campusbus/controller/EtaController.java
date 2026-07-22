package com.campusbus.controller;

import com.campusbus.service.EtaService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/eta")
@CrossOrigin(origins = "*")
public class EtaController {

    @Autowired
    private EtaService etaService;

    @GetMapping
    public double getEta(@RequestParam Long busId, @RequestParam Long stopId, 
                         @RequestParam double currentLat, @RequestParam double currentLon) {
        return etaService.calculateEta(busId, stopId, currentLat, currentLon);
    }
}

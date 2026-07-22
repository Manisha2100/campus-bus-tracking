package com.campusbus.controller;

import com.campusbus.dto.LocationPayload;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class LocationController {

    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    // WebSocket Endpoint: Client sends to /app/location/{busId}
    @MessageMapping("/location/{busId}")
    public void processLocationUpdate(@DestinationVariable Long busId, @Payload LocationPayload location) {
        // Broadcast to all subscribers listening to /topic/bus/{busId}
        messagingTemplate.convertAndSend("/topic/bus/" + busId, location);
    }

    // REST Fallback / Alternative
    @PostMapping("/api/location/update")
    public void updateLocationRest(@RequestBody LocationPayload location) {
        messagingTemplate.convertAndSend("/topic/bus/" + location.getBusId(), location);
    }
}

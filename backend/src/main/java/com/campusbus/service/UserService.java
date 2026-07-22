package com.campusbus.service;

import com.campusbus.entity.Role;
import com.campusbus.entity.User;
import com.campusbus.repository.BusRepository;
import com.campusbus.repository.TripRepository;
import com.campusbus.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class UserService {
    @Autowired
    private UserRepository userRepository;

    @Autowired
    private BusRepository busRepository;

    @Autowired
    private TripRepository tripRepository;

    public List<User> getUsersByRole(Role role) {
        return userRepository.findAll().stream()
                .filter(u -> u.getRole() == role)
                .collect(Collectors.toList());
    }

    public User createUser(User user) {
        return userRepository.save(user);
    }

    @Transactional
    public void deleteUser(Long id) {
        // 1. Delete all trips associated with this driver
        List<com.campusbus.entity.Trip> trips = tripRepository.findByDriver_UserId(id);
        tripRepository.deleteAll(trips);

        // 2. Un-assign this driver from any bus (set driver to null)
        busRepository.findByDriver_UserId(id).ifPresent(bus -> {
            bus.setDriver(null);
            busRepository.save(bus);
        });

        // 3. Now safely delete the user
        userRepository.deleteById(id);
    }
}

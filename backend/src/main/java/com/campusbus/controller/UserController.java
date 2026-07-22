package com.campusbus.controller;

import com.campusbus.entity.Role;
import com.campusbus.entity.User;
import com.campusbus.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
@PreAuthorize("hasRole('ADMIN')")
public class UserController {

    @Autowired
    private UserService userService;

    @GetMapping("/students")
    public List<User> getStudents() {
        return userService.getUsersByRole(Role.STUDENT);
    }

    @GetMapping("/drivers")
    public List<User> getDrivers() {
        return userService.getUsersByRole(Role.DRIVER);
    }

    @PostMapping("/users")
    public User createUser(@RequestBody User user) {
        return userService.createUser(user);
    }

    @DeleteMapping("/users/{id}")
    public void deleteUser(@PathVariable Long id) {
        userService.deleteUser(id);
    }
}

package com.campusbus.dto;

import com.campusbus.entity.Role;
import lombok.Data;

@Data
public class SignupRequest {
    private String name;
    private String email;
    private String password;
    private String phone;
    private Role role;
}

package com.example.serviceuniverse.dto;

import jakarta.validation.constraints.*;
public class BookRequest {
    @NotBlank public String licenseNumber;
    @NotNull public Long hospitalId;
    @NotNull public Long departmentId;
    @NotNull public Long doctorId;
    @NotBlank public String date; // "2025-09-21"
    @NotBlank public String time; // "14:30"
}

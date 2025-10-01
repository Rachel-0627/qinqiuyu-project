package com.example.serviceuniverse.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(
        uniqueConstraints = @UniqueConstraint(name="uk_doctor_start", columnNames = {"doctor_id", "startTime"})
)
public class Appointment {
    public enum Status { BOOKED, CANCELED }

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;

    @Column(nullable = false, unique = true, updatable = false)
    public String code; // 预约码

    @Column(nullable = false)
    public String licenseNumber; // 页面上的 License Number（可当医保/证件号）

    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    public Doctor doctor;

    @Column(nullable = false)
    public LocalDateTime startTime;

    @Column(nullable = false)
    public LocalDateTime endTime;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    public Status status = Status.BOOKED;

    @PrePersist
    public void genCode() {
        if (code == null) code = UUID.randomUUID().toString().substring(0, 8).toUpperCase();
    }
}

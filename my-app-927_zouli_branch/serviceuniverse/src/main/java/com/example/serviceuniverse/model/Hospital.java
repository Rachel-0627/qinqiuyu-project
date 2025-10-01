package com.example.serviceuniverse.model;

import jakarta.persistence.*;

@Entity
public class Hospital {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;
    @Column(nullable = false, unique = true)
    public String name;
    public String address;
}

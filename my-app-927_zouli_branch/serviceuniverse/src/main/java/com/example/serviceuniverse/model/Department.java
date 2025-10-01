package com.example.serviceuniverse.model;

import jakarta.persistence.*;

@Entity
public class Department {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;
    @Column(nullable = false)
    public String name;

    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    public Hospital hospital;
}

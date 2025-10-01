package com.example.serviceuniverse.model;

import jakarta.persistence.*;

@Entity
public class Doctor {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;
    @Column(nullable = false)
    public String name;

    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    public Department department;

    // 简化：固定工作时间段与时长
    public int workStartHour = 9;   // 9:00
    public int workEndHour = 17;    // 17:00
    public int slotMinutes = 30;    // 每次诊断 30 分钟
}

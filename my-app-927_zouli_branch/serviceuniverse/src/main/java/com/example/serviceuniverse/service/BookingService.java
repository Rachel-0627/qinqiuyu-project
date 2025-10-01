package com.example.serviceuniverse.service;

import com.example.serviceuniverse.model.*;
import com.example.serviceuniverse.repo.*;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.*;
import java.util.*;
import java.util.stream.Collectors;
import java.util.stream.Stream;

@Service
public class BookingService {
    private final HospitalRepo hospitalRepo;
    private final DepartmentRepo departmentRepo;
    private final DoctorRepo doctorRepo;
    private final AppointmentRepo appointmentRepo;

    public BookingService(HospitalRepo h, DepartmentRepo d, DoctorRepo dr, AppointmentRepo ar) {
        this.hospitalRepo = h; this.departmentRepo = d; this.doctorRepo = dr; this.appointmentRepo = ar;
    }

    public List<Hospital> hospitals() { return hospitalRepo.findAll(); }
    public List<Department> departments(Long hospitalId) { return departmentRepo.findByHospitalId(hospitalId); }
    public List<Doctor> doctors(Long deptId) { return doctorRepo.findByDepartmentId(deptId); }

    /** 计算某医生某日可预约的时间段（排除已被预约的） */
    public List<LocalTime> availableSlots(Long doctorId, LocalDate date) {
        Doctor doctor = doctorRepo.findById(doctorId).orElseThrow();
        LocalDateTime dayStart = date.atTime(doctor.workStartHour, 0);
        LocalDateTime dayEnd   = date.atTime(doctor.workEndHour,   0);

        // 已被预约的开始时间集合
        Set<LocalDateTime> taken = appointmentRepo
                .findByDoctorIdAndStartTimeBetweenAndStatus(doctorId, dayStart, dayEnd, Appointment.Status.BOOKED)
                .stream().map(a -> a.startTime).collect(Collectors.toSet());

        // 生成所有候选时间点
        List<LocalTime> all = new ArrayList<>();
        for (LocalDateTime t = dayStart; !t.isAfter(dayEnd.minusMinutes(doctor.slotMinutes)); t = t.plusMinutes(doctor.slotMinutes)) {
            if (!taken.contains(t)) all.add(t.toLocalTime());
        }
        return all;
    }

    @Transactional
    public Appointment book(String licenseNumber, Long doctorId, LocalDate date, LocalTime time) {
        Doctor doctor = doctorRepo.findById(doctorId).orElseThrow();
        LocalDateTime start = LocalDateTime.of(date, time);
        LocalDateTime end = start.plusMinutes(doctor.slotMinutes);

        // 依赖 DB 层唯一约束(doctor_id, startTime) 抗并发
        Appointment ap = new Appointment();
        ap.licenseNumber = licenseNumber;
        ap.doctor = doctor;
        ap.startTime = start;
        ap.endTime = end;

        try {
            return appointmentRepo.save(ap);
        } catch (DataIntegrityViolationException e) {
            // 有人刚好抢先：转成业务错误
            throw new IllegalStateException("This slot has just been booked. Please choose another time.");
        }
    }

    public Appointment findByCode(String code) {
        Appointment ap = appointmentRepo.findByCode(code);
        if (ap == null) throw new NoSuchElementException("Appointment not found");
        return ap;
    }

    @Transactional
    public void cancel(String code) {
        Appointment ap = findByCode(code);
        ap.status = Appointment.Status.CANCELED;
    }
}

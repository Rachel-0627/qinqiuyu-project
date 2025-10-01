package com.example.serviceuniverse.controller.web;

import com.example.serviceuniverse.model.*;
import com.example.serviceuniverse.service.BookingService;
import com.example.serviceuniverse.dto.BookRequest;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class BookingController {
    private final BookingService svc;
    public BookingController(BookingService svc){ this.svc = svc; }

    @GetMapping("/hospitals")
    public List<Hospital> hospitals(){ return svc.hospitals(); }

    @GetMapping("/hospitals/{id}/departments")
    public List<Department> departments(@PathVariable Long id){ return svc.departments(id); }

    @GetMapping("/departments/{id}/doctors")
    public List<Doctor> doctors(@PathVariable Long id){ return svc.doctors(id); }

    @GetMapping("/doctors/{id}/slots")
    public List<String> slots(@PathVariable Long id, @RequestParam String date) {
        LocalDate d = LocalDate.parse(date);
        return svc.availableSlots(id, d).stream().map(LocalTime::toString).toList();
    }

    @PostMapping("/appointments")
    public Map<String,Object> book(@Valid @RequestBody BookRequest req) {
        var ap = svc.book(
                req.licenseNumber, req.doctorId,
                LocalDate.parse(req.date), LocalTime.parse(req.time)
        );
        return Map.of("code", ap.code, "appointmentId", ap.id);
    }

    @GetMapping("/appointments/{code}")
    public Appointment get(@PathVariable String code){ return svc.findByCode(code); }

    @DeleteMapping("/appointments/{code}")
    public ResponseEntity<?> cancel(@PathVariable String code){
        svc.cancel(code);
        return ResponseEntity.noContent().build();
    }
}

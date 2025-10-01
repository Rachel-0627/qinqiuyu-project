package com.example.serviceuniverse.repo;
import com.example.serviceuniverse.model.Appointment;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDateTime;
import java.util.List;

public interface AppointmentRepo extends JpaRepository<Appointment, Long> {
    default List<Appointment> findByDoctorIdAndStartTimeBetweenAndStatus(
            Long doctorId, LocalDateTime start, LocalDateTime end, Appointment.Status status) {
        return null; // todo
    }

    Appointment findByCode(String code);
}




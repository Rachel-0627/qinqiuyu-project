package com.example.serviceuniverse.repo;
import com.example.serviceuniverse.model.Department;
import com.example.serviceuniverse.model.Hospital;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface DepartmentRepo extends JpaRepository<Department, Long> {
    List<Department> findByHospitalId(Long hospitalId);
}

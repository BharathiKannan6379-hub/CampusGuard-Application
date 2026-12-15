package com.campus.safety.service;

import com.campus.safety.dto.DepartmentDto;
import com.campus.safety.entity.Department;
import com.campus.safety.repository.DepartmentRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class DepartmentService {

    private final DepartmentRepository departmentRepository;

    public DepartmentService(DepartmentRepository departmentRepository) {
        this.departmentRepository = departmentRepository;
    }

    public List<DepartmentDto> getAllDepartments() {
        return departmentRepository.findAll().stream()
                .map(this::toDto)
                .toList();
    }

    private DepartmentDto toDto(Department dept) {
        return new DepartmentDto(dept.getId(), dept.getName(), dept.getDescription());
    }
}

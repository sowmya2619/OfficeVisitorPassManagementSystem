
package com.officevisitorpass.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.officevisitorpass.entity.OfficeVisitorPass;

@Repository
public interface OfficeVisitorPassRepo
        extends JpaRepository<OfficeVisitorPass, Long> {

    // Search using three parameters
    List<OfficeVisitorPass> findByVisitorNameAndMobileNumberAndDepartment(
            String visitorName,
            String mobileNumber,
            String department);
}

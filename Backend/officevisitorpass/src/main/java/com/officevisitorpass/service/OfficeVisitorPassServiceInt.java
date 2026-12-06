
package com.officevisitorpass.service;

import java.util.List;

import com.officevisitorpass.entity.OfficeVisitorPass;

public interface OfficeVisitorPassServiceInt {

    // CREATE
    OfficeVisitorPass saveVisitor(OfficeVisitorPass visitor);

    // READ ALL
    List<OfficeVisitorPass> getAllVisitors();

    // READ BY ID
    OfficeVisitorPass getVisitorById(Long id);

    // SEARCH USING THREE PARAMETERS
    List<OfficeVisitorPass> getVisitorByDetails(
            String visitorName,
            String mobileNumber,
            String department);

    // UPDATE
    OfficeVisitorPass updateVisitor(
            Long id,
            OfficeVisitorPass visitor);

    // DELETE
    void deleteVisitor(Long id);
}

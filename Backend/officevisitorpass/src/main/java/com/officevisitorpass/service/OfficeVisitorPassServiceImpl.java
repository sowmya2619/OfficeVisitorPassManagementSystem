
package com.officevisitorpass.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

import com.officevisitorpass.entity.OfficeVisitorPass;
import com.officevisitorpass.repository.OfficeVisitorPassRepo;

@Service
public class OfficeVisitorPassServiceImpl
        implements OfficeVisitorPassServiceInt {

    @Autowired
    private OfficeVisitorPassRepo repo;

    // CREATE
    @Override
    public OfficeVisitorPass saveVisitor(OfficeVisitorPass visitor) {

        visitor.setId(null);

        return repo.save(visitor);
    }

    // READ ALL
    @Override
    public List<OfficeVisitorPass> getAllVisitors() {

        return repo.findAll();
    }

    // READ BY ID
    @Override
    public OfficeVisitorPass getVisitorById(Long id) {

        return repo.findById(id)
                .orElseThrow(() ->
                    new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Visitor not found with ID: " + id));
    }

    // SEARCH USING THREE PARAMETERS
    @Override
    public List<OfficeVisitorPass> getVisitorByDetails(
            String visitorName,
            String mobileNumber,
            String department) {

        return repo.findByVisitorNameAndMobileNumberAndDepartment(
                visitorName,
                mobileNumber,
                department);
    }

    // UPDATE
    @Override
    public OfficeVisitorPass updateVisitor(
            Long id,
            OfficeVisitorPass visitor) {

        OfficeVisitorPass existingVisitor = getVisitorById(id);

        existingVisitor.setVisitorName(visitor.getVisitorName());
        existingVisitor.setMobileNumber(visitor.getMobileNumber());
        existingVisitor.setPersonToMeet(visitor.getPersonToMeet());
        existingVisitor.setDepartment(visitor.getDepartment());
        existingVisitor.setPurpose(visitor.getPurpose());
        existingVisitor.setStatus(visitor.getStatus());

        return repo.save(existingVisitor);
    }

    // DELETE
    @Override
    public void deleteVisitor(Long id) {

        OfficeVisitorPass existingVisitor = getVisitorById(id);

        repo.delete(existingVisitor);
    }
}

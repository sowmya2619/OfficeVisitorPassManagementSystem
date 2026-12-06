
package com.officevisitorpass.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.officevisitorpass.entity.OfficeVisitorPass;
import com.officevisitorpass.service.OfficeVisitorPassServiceInt;

@RestController
@RequestMapping("/api/visitors")
@CrossOrigin(origins = "*")
public class OfficeVisitorPassController {

    @Autowired
    private OfficeVisitorPassServiceInt service;

    // CREATE VISITOR
    @PostMapping
    public ResponseEntity<OfficeVisitorPass> saveVisitor(
            @RequestBody OfficeVisitorPass visitor) {

        return new ResponseEntity<>(
                service.saveVisitor(visitor),
                HttpStatus.CREATED);
    }

    // GET ALL VISITORS
    @GetMapping
    public ResponseEntity<List<OfficeVisitorPass>> getAllVisitors() {

        return ResponseEntity.ok(service.getAllVisitors());
    }

    // GET VISITOR BY ID
    @GetMapping("/{id}")
    public ResponseEntity<OfficeVisitorPass> getVisitorById(
            @PathVariable Long id) {

        return ResponseEntity.ok(service.getVisitorById(id));
    }

    // SEARCH USING THREE PARAMETERS
    @GetMapping("/search")
    public ResponseEntity<List<OfficeVisitorPass>> getVisitorByDetails(
            @RequestParam String visitorName,
            @RequestParam String mobileNumber,
            @RequestParam String department) {

        return ResponseEntity.ok(
                service.getVisitorByDetails(
                        visitorName,
                        mobileNumber,
                        department));
    }

    // UPDATE VISITOR
    @PutMapping("/{id}")
    public ResponseEntity<OfficeVisitorPass> updateVisitor(
            @PathVariable Long id,
            @RequestBody OfficeVisitorPass visitor) {

        return ResponseEntity.ok(
                service.updateVisitor(id, visitor));
    }

    // DELETE VISITOR
    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteVisitor(
            @PathVariable Long id) {

        service.deleteVisitor(id);

        return ResponseEntity.ok(
                "Visitor deleted successfully");
    }
}

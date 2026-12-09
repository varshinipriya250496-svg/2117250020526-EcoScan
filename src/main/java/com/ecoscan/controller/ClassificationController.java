
package com.ecoscan.controller;

import com.ecoscan.model.ClassificationRequest;
import com.ecoscan.model.ClassificationResult;
import com.ecoscan.service.WasteSortingService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
public class ClassificationController {

    private final WasteSortingService sortingService;

    public ClassificationController(WasteSortingService sortingService) {
        this.sortingService = sortingService;
    }

    @PostMapping("/classify")
    public ResponseEntity<ClassificationResult> classify(
            @Valid @RequestBody ClassificationRequest request) {

        ClassificationResult result = sortingService.classify(
                request.getLabel(),
                request.getConfidence()
        );

        return ResponseEntity.ok(result);
    }

    @GetMapping("/health")
    public ResponseEntity<String> healthCheck() {
        return ResponseEntity.ok("EcoScan AI is running successfully!");
    }
}

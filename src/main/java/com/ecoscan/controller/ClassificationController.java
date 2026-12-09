package com.ecoscan.controller;

import com.ecoscan.model.ClassificationRequest;
import com.ecoscan.model.ClassificationResult;
import com.ecoscan.service.WasteSortingService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class ClassificationController {
    private final WasteSortingService sortingService;

    public ClassificationController(WasteSortingService sortingService) {
        this.sortingService = sortingService;
    }

    @PostMapping("/classify")
    public ClassificationResult classify(@Valid @RequestBody ClassificationRequest request) {
        return sortingService.classify(request.getLabel(), request.getConfidence());
    }
}

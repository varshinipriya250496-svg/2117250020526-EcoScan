
package com.ecoscan.model;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.NotNull;

public class ClassificationRequest {

    @NotBlank(message = "Waste item label cannot be empty")
    private String label;

    @NotNull
    @DecimalMin(value = "0.0", message = "Confidence must be at least 0")
    @DecimalMax(value = "1.0", message = "Confidence cannot exceed 1")
    private Double confidence = 0.0;

    public ClassificationRequest() {
    }

    public ClassificationRequest(String label, Double confidence) {
        this.label = label;
        this.confidence = confidence;
    }

    public String getLabel() {
        return label;
    }

    public void setLabel(String label) {
        this.label = label;
    }

    public Double getConfidence() {
        return confidence;
    }

    public void setConfidence(Double confidence) {
        this.confidence = confidence;
    }
}

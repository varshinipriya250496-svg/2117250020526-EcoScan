package com.ecoscan.model;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.DecimalMax;

public class ClassificationRequest {
    @NotBlank
    private String label;
    @DecimalMin("0.0")
    @DecimalMax("1.0")
    private double confidence;

    public String getLabel() { return label; }
    public void setLabel(String label) { this.label = label; }
    public double getConfidence() { return confidence; }
    public void setConfidence(double confidence) { this.confidence = confidence; }
}

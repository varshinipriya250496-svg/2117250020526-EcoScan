
package com.ecoscan.model;

public class ClassificationResult {

    private final String item;
    private final String category;
    private final String bin;
    private final String binColor;
    private final String tip;
    private final double confidence;
    private final boolean recognized;
    private final String voiceMessage;

    public ClassificationResult(
            String item,
            String category,
            String bin,
            String binColor,
            String tip,
            double confidence,
            boolean recognized) {

        this.item = item;
        this.category = category;
        this.bin = bin;
        this.binColor = binColor;
        this.tip = tip;
        this.confidence = confidence;
        this.recognized = recognized;

        this.voiceMessage = recognized
                ? "The detected item is " + item
                  + ". Please put it in the " + bin + "."
                : "Sorry, the waste item could not be recognized. Please scan again.";
    }

    public String getItem() {
        return item;
    }

    public String getCategory() {
        return category;
    }

    public String getBin() {
        return bin;
    }

    public String getBinColor() {
        return binColor;
    }

    public String getTip() {
        return tip;
    }

    public double getConfidence() {
        return confidence;
    }

    public boolean isRecognized() {
        return recognized;
    }

    public String getVoiceMessage() {
        return voiceMessage;
    }
}

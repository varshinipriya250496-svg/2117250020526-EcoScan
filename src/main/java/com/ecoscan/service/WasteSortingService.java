
package com.ecoscan.service;

import com.ecoscan.model.ClassificationResult;
import org.springframework.stereotype.Service;

import java.util.Locale;
import java.util.Map;

@Service
public class WasteSortingService {

    private record WasteInfo(
            String category,
            String bin,
            String color,
            String tip) {}

    private static final Map<String, WasteInfo> ITEMS = Map.ofEntries(

        // Organic waste
        Map.entry("banana", new WasteInfo(
                "Organic / Biodegradable",
                "Green bin", "green",
                "Place banana waste in a compost collection bin.")),

        Map.entry("banana peel", new WasteInfo(
                "Organic / Biodegradable",
                "Green bin", "green",
                "Banana peels are suitable for composting.")),

        Map.entry("apple", new WasteInfo(
                "Organic / Biodegradable",
                "Green bin", "green",
                "Place fruit waste in the compost bin.")),

        Map.entry("vegetable", new WasteInfo(
                "Organic / Biodegradable",
                "Green bin", "green",
                "Keep vegetable scraps separate for composting.")),

        Map.entry("food waste", new WasteInfo(
                "Organic / Biodegradable",
                "Green bin", "green",
                "Separate food waste for composting.")),

        // Paper waste
        Map.entry("paper", new WasteInfo(
                "Paper Recyclable",
                "Blue bin", "blue",
                "Keep paper clean and dry before recycling.")),

        Map.entry("newspaper", new WasteInfo(
                "Paper Recyclable",
                "Blue bin", "blue",
                "Bundle newspapers and keep them dry.")),

        Map.entry("cardboard", new WasteInfo(
                "Paper Recyclable",
                "Blue bin", "blue",
                "Flatten clean cardboard before recycling.")),

        // Metal waste
        Map.entry("steel", new WasteInfo(
                "Metal Recyclable",
                "Blue bin", "blue",
                "Send clean steel items for metal recycling.")),

        Map.entry("steel can", new WasteInfo(
                "Metal Recyclable",
                "Blue bin", "blue",
                "Empty and rinse steel cans where practical.")),

        Map.entry("aluminium can", new WasteInfo(
                "Metal Recyclable",
                "Blue bin", "blue",
                "Empty cans and follow local metal recycling rules.")),

        // Plastic waste
        Map.entry("plastic", new WasteInfo(
                "Plastic Recyclable",
                "Separate plastic collection", "yellow",
                "Check the plastic type and local recycling rules.")),

        Map.entry("plastic bottle", new WasteInfo(
                "Plastic Recyclable",
                "Separate plastic collection", "yellow",
                "Empty and rinse plastic bottles before recycling.")),

        // Glass waste
        Map.entry("glass", new WasteInfo(
                "Glass Recyclable",
                "Separate glass collection", "purple",
                "Follow local glass collection rules.")),

        Map.entry("glass bottle", new WasteInfo(
                "Glass Recyclable",
                "Separate glass collection", "purple",
                "Handle glass carefully and use designated collection.")
        )
    );

    public ClassificationResult classify(
            String rawLabel,
            double confidence) {

        String label = rawLabel == null
                ? ""
                : rawLabel.trim().toLowerCase(Locale.ROOT);

        // Reject invalid confidence values
        if (confidence < 0 || confidence > 1
                || Double.isNaN(confidence)
                || Double.isInfinite(confidence)) {

            return unknownResult(rawLabel, confidence);
        }

        // Check whether item is recognized
        WasteInfo info = ITEMS.get(label);

        // Unknown or low-confidence item
        if (info == null || confidence < 0.65) {
            return unknownResult(rawLabel, confidence);
        }

        // Successful classification
        return new ClassificationResult(
                rawLabel,
                info.category(),
                info.bin(),
                info.color(),
                info.tip(),
                confidence,
                true
        );
    }

    private ClassificationResult unknownResult(
            String label,
            double confidence) {

        return new ClassificationResult(
                label == null ? "Unknown item" : label,
                "Uncertain / Unknown",
                "Please rescan",
                "gray",
                "The item could not be identified confidently. "
                + "Try scanning one item in good lighting.",
                confidence,
                false
        );
    }
}

package com.ecoscan.service;

import com.ecoscan.model.ClassificationResult;
import org.springframework.stereotype.Service;
import java.util.Locale;
import java.util.Map;

@Service
public class WasteSortingService {
    private record WasteInfo(String category, String bin, String color, String tip) {}

    // Adapt bin colours to your local municipality's waste-segregation rules.
    private static final Map<String, WasteInfo> ITEMS = Map.ofEntries(
        Map.entry("banana", new WasteInfo("Organic / biodegradable", "Green bin", "green", "Place food scraps in a compost or wet-waste collection bin.")),
        Map.entry("banana peel", new WasteInfo("Organic / biodegradable", "Green bin", "green", "Suitable for composting.")),
        Map.entry("vegetable", new WasteInfo("Organic / biodegradable", "Green bin", "green", "Keep food scraps separate for composting.")),
        Map.entry("paper", new WasteInfo("Paper recyclable", "Blue bin", "blue", "Keep paper clean and dry before recycling.")),
        Map.entry("cardboard", new WasteInfo("Paper recyclable", "Blue bin", "blue", "Flatten clean cardboard before recycling.")),
        Map.entry("steel", new WasteInfo("Metal recyclable", "Blue bin", "blue", "Empty and rinse the can where practical.")),
        Map.entry("steel can", new WasteInfo("Metal recyclable", "Blue bin", "blue", "Empty and rinse the can where practical.")),
        Map.entry("plastic bottle", new WasteInfo("Plastic recyclable", "Separate plastic collection", "yellow", "Empty and rinse; follow local plastic collection rules.")),
        Map.entry("glass bottle", new WasteInfo("Glass recyclable", "Separate glass collection", "purple", "Handle carefully and follow local glass collection rules."))
    );

    public ClassificationResult classify(String rawLabel, double confidence) {
        String label = rawLabel == null ? "" : rawLabel.trim().toLowerCase(Locale.ROOT);
        WasteInfo info = ITEMS.get(label);
        if (info == null || confidence < 0.65) {
            return new ClassificationResult(rawLabel, "Uncertain / unknown", "Please rescan", "gray",
                "The model is not confident enough. Try a clearer view with one item in the frame.", confidence, false);
        }
        return new ClassificationResult(rawLabel, info.category(), info.bin(), info.color(),
            info.tip(), confidence, true);
    }
}

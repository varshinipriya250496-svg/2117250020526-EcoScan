
package com.ecoscan;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class EcoScanApplication {

    public static void main(String[] args) {

        SpringApplication.run(EcoScanApplication.class, args);

        System.out.println("=================================");
        System.out.println("       ECOSCAN AI STARTED        ");
        System.out.println("=================================");
        System.out.println("Application URL: http://localhost:8080");
        System.out.println("Smart Waste Sorting System Ready!");
    }
}

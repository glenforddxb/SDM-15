package com.cth.sdm.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.io.File;
import java.nio.file.Files;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class FolderPickupHandler implements DocumentPickupHandler {

    private final DocumentService documentService;
    private String pickupDirectoryPath = "/tmp/sdde-pickup";
    private boolean enabled = true;

    @Override
    public String getHandlerType() {
        return "FOLDER";
    }

    @Override
    public void configure(Map<String, String> properties) {
        if (properties.containsKey("pickup.folder.path")) {
            this.pickupDirectoryPath = properties.get("pickup.folder.path");
        }
        if (properties.containsKey("pickup.folder.enabled")) {
            this.enabled = Boolean.parseBoolean(properties.get("pickup.folder.enabled"));
        }
    }

    @Override
    @Scheduled(fixedDelayString = "${pickup.poll-rate:10000}")
    public void poll() {
        if (!enabled) {
            return;
        }

        File folder = new File(pickupDirectoryPath);
        if (!folder.exists()) {
            boolean created = folder.mkdirs();
            if (!created) {
                return;
            }
        }

        File[] files = folder.listFiles();
        if (files == null) {
            return;
        }

        for (File file : files) {
            if (file.isFile() && !file.getName().startsWith(".")) {
                try {
                    log.info("Pickup Handler polling discovered file: {}", file.getName());
                    byte[] fileBytes = Files.readAllBytes(file.toPath());

                    // Parse metadata from file naming standard: APP-PHASE_vVERSION_filename.ext
                    // Example: CRM-2_v1.0_SystemRequirementsSpecification.pdf
                    String[] parts = file.getName().split("_", 3);
                    String appCode = "ABC";
                    Integer phase = 1;
                    String version = "1.0";

                    if (parts.length >= 2) {
                        String[] appPhase = parts[0].split("-");
                        if (appPhase.length >= 1) appCode = appPhase[0];
                        if (appPhase.length >= 2) {
                            try {
                                phase = Integer.parseInt(appPhase[1]);
                            } catch (NumberFormatException ignored) {}
                        }

                        if (parts[1].startsWith("v")) {
                            version = parts[1].substring(1);
                        }
                    }

                    documentService.uploadDocument(
                            file.getName(),
                            fileBytes,
                            appCode,
                            phase,
                            version,
                            "system_pickup"
                    );

                    // Successfully processed, remove file
                    Files.delete(file.toPath());
                    log.info("Successfully ingested and deleted: {}", file.getName());
                } catch (Exception e) {
                    log.error("Folder Pickup Handler ingestion failed for: " + file.getName(), e);
                }
            }
        }
    }
}

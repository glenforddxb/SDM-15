package com.cth.sdm.controller;

import com.cth.sdm.domain.SystemConfig;
import com.cth.sdm.service.SystemConfigService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/config")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class SystemConfigController {

    private final SystemConfigService systemConfigService;

    @GetMapping
    public ResponseEntity<List<SystemConfig>> getConfigs() {
        return ResponseEntity.ok(systemConfigService.getAllConfigs());
    }

    @PutMapping
    public ResponseEntity<SystemConfig> updateConfig(@RequestParam String key, @RequestParam String value) {
        return ResponseEntity.ok(systemConfigService.updateConfig(key, value));
    }
}

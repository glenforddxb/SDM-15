package com.cth.sdm.service;

import com.cth.sdm.domain.SystemConfig;
import com.cth.sdm.repository.SystemConfigRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class SystemConfigService {

    private final SystemConfigRepository systemConfigRepository;

    public List<SystemConfig> getAllConfigs() {
        return systemConfigRepository.findAll();
    }

    public Optional<SystemConfig> getConfig(String key) {
        return systemConfigRepository.findByKey(key);
    }

    public SystemConfig updateConfig(String key, String value) {
        SystemConfig config = systemConfigRepository.findByKey(key)
                .orElse(SystemConfig.builder().key(key).value(value).build());
        config.setValue(value);
        return systemConfigRepository.save(config);
    }
}

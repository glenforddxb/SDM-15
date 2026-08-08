package com.cth.sdm.service;

import com.cth.sdm.domain.AuditLog;
import com.cth.sdm.repository.AuditLogRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AuditLogService {

    private final AuditLogRepository auditLogRepository;

    public void log(String username, String ip, String operation, String oldVal, String newVal, String fileName) {
        AuditLog audit = AuditLog.builder()
                .timestamp(LocalDateTime.now())
                .username(username)
                .ipAddress(ip)
                .operation(operation)
                .oldValue(oldVal)
                .newValue(newVal)
                .fileName(fileName)
                .build();
        auditLogRepository.save(audit);
    }

    public List<AuditLog> getAllLogs() {
        return auditLogRepository.findAll();
    }
}

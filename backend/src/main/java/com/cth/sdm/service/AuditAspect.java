package com.cth.sdm.service;

import com.cth.sdm.domain.AuditLog;
import com.cth.sdm.repository.AuditLogRepository;
import jakarta.servlet.http.HttpServletRequest;
import org.aspectj.lang.JoinPoint;
import org.aspectj.lang.annotation.AfterReturning;
import org.aspectj.lang.annotation.Aspect;
import org.aspectj.lang.annotation.Pointcut;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;

@Aspect
@Component
public class AuditAspect {

    @Autowired
    private AuditLogRepository auditLogRepository;

    @Autowired(required = false)
    private HttpServletRequest request;

    @Pointcut("execution(* com.cth.sdm.controller..*(..)) && !execution(* com.cth.sdm.controller.AuditLogController.*(..))")
    public void controllerMethods() {}

    @AfterReturning(pointcut = "controllerMethods()", returning = "result")
    public void logAfter(JoinPoint joinPoint, Object result) {
        String username = "Anonymous";
        if (SecurityContextHolder.getContext().getAuthentication() != null) {
            username = SecurityContextHolder.getContext().getAuthentication().getName();
        }

        String ip = "127.0.0.1";
        if (request != null) {
            ip = request.getRemoteAddr();
        }

        String operation = joinPoint.getSignature().getDeclaringType().getSimpleName() + "." + joinPoint.getSignature().getName();

        AuditLog audit = AuditLog.builder()
                .timestamp(LocalDateTime.now())
                .username(username)
                .ipAddress(ip)
                .operation(operation)
                .oldValue(null)
                .newValue(result != null ? result.toString() : "Success")
                .build();

        auditLogRepository.save(audit);
    }
}

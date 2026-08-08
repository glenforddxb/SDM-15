package com.cth.sdm.controller;

import com.cth.sdm.domain.DocumentMetadata;
import com.cth.sdm.service.DocumentService;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/documents")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class DocumentController {

    private final DocumentService documentService;

    @PostMapping("/upload")
    public ResponseEntity<DocumentMetadata> uploadFile(
            @RequestParam("file") MultipartFile file,
            @RequestParam("applicationCode") String appCode,
            @RequestParam("sdlcPhase") Integer sdlcPhase,
            @RequestParam("version") String version,
            Principal principal
    ) {
        String username = principal != null ? principal.getName() : "system_user";
        try {
            DocumentMetadata metadata = documentService.uploadDocument(
                    file.getOriginalFilename(),
                    file.getBytes(),
                    appCode,
                    sdlcPhase,
                    version,
                    username
            );
            return ResponseEntity.ok(metadata);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    @GetMapping("/phases/{phase}")
    public ResponseEntity<List<DocumentMetadata>> getByPhase(@PathVariable Integer phase) {
        return ResponseEntity.ok(documentService.getDocumentsByPhase(phase));
    }

    @PostMapping("/{documentId}/workflow")
    public ResponseEntity<Void> processWorkflow(
            @PathVariable String documentId,
            @RequestBody WorkflowActionRequest request,
            Principal principal
    ) {
        String username = principal != null ? principal.getName() : "system_user";
        documentService.updateWorkflowStatus(documentId, request.getAction(), username);
        return ResponseEntity.ok().build();
    }

    @Data
    public static class WorkflowActionRequest {
        private String action; // CHECK, APPROVE, REJECT
        private String comments;
    }
}

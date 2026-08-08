package com.cth.sdm.controller;

import com.cth.sdm.domain.DocumentMetadata;
import com.cth.sdm.service.DocumentService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;
import org.springframework.http.ResponseEntity;

import java.security.Principal;
import java.util.Collections;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class DocumentControllerTest {

    @Mock
    private DocumentService documentService;

    @InjectMocks
    private DocumentController documentController;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
    }

    @Test
    void testGetByPhase() {
        // Arrange
        DocumentMetadata mockDoc = DocumentMetadata.builder()
                .documentCode("PAY-P101")
                .sdlcPhase(1)
                .build();
        when(documentService.getDocumentsByPhase(1)).thenReturn(Collections.singletonList(mockDoc));

        // Act
        ResponseEntity<List<DocumentMetadata>> response = documentController.getByPhase(1);

        // Assert
        assertNotNull(response);
        assertEquals(200, response.getStatusCode().value());
        assertNotNull(response.getBody());
        assertEquals(1, response.getBody().size());
        assertEquals("PAY-P101", response.getBody().get(0).getDocumentCode());
    }

    @Test
    void testProcessWorkflow() {
        // Arrange
        Principal mockPrincipal = mock(Principal.class);
        when(mockPrincipal.getName()).thenReturn("test_approver");
        DocumentController.WorkflowActionRequest request = new DocumentController.WorkflowActionRequest();
        request.setAction("APPROVE");
        request.setComments("Looks great!");

        // Act
        ResponseEntity<Void> response = documentController.processWorkflow("doc-123", request, mockPrincipal);

        // Assert
        assertNotNull(response);
        assertEquals(200, response.getStatusCode().value());
        verify(documentService, times(1)).updateWorkflowStatus("doc-123", "APPROVE", "test_approver");
    }
}

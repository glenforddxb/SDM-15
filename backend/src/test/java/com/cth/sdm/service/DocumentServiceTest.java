package com.cth.sdm.service;

import com.cth.sdm.domain.DocumentMetadata;
import com.cth.sdm.repository.AIRecommendationRepository;
import com.cth.sdm.repository.DocumentMetadataRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class DocumentServiceTest {

    @Mock
    private DocumentMetadataRepository documentMetadataRepository;

    @Mock
    private AIRecommendationRepository aiRecommendationRepository;

    @InjectMocks
    private DocumentService documentService;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
    }

    @Test
    void testUploadDocumentCodeGeneration() {
        // Arrange
        String filename = "DesignDoc.pdf";
        byte[] fileBytes = new byte[]{1, 2, 3};
        String appCode = "CRM";
        Integer phase = 3;
        String version = "1.0";
        String username = "test_maker";

        when(documentMetadataRepository.countByApplicationCodeAndSdlcPhase("CRM", 3)).thenReturn(4L);
        when(documentMetadataRepository.save(any(DocumentMetadata.class))).thenAnswer(invocation -> invocation.getArgument(0));

        // Act
        DocumentMetadata result = documentService.uploadDocument(filename, fileBytes, appCode, phase, version, username);

        // Assert
        assertNotNull(result);
        assertEquals("CRM-P305", result.getDocumentCode()); // Counts 4 + 1 = 5, code CRM-P305
        assertEquals("CRM", result.getApplicationCode());
        assertEquals(3, result.getSdlcPhase());
        verify(documentMetadataRepository, atLeastOnce()).save(any(DocumentMetadata.class));
    }

    @Test
    void testUpdateWorkflowStatus() {
        // Arrange
        String docId = "doc-123";
        DocumentMetadata mockDoc = DocumentMetadata.builder()
                .documentId(docId)
                .status("Indexed")
                .build();

        when(documentMetadataRepository.findByDocumentId(docId)).thenReturn(Optional.of(mockDoc));
        when(documentMetadataRepository.save(any(DocumentMetadata.class))).thenReturn(mockDoc);

        // Act
        documentService.updateWorkflowStatus(docId, "CHECK", "checker_user");

        // Assert
        assertEquals("Pending Approval", mockDoc.getStatus());
        verify(documentMetadataRepository, times(1)).save(mockDoc);
    }
}

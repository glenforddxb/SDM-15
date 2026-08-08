package com.cth.sdm.repository;

import com.cth.sdm.domain.DocumentMetadata;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface DocumentMetadataRepository extends JpaRepository<DocumentMetadata, Long> {
    Optional<DocumentMetadata> findByDocumentId(String documentId);
    Optional<DocumentMetadata> findByDocumentCode(String documentCode);
    List<DocumentMetadata> findBySdlcPhase(Integer sdlcPhase);
    List<DocumentMetadata> findByApplicationCodeAndSdlcPhase(String applicationCode, Integer sdlcPhase);
    long countByApplicationCodeAndSdlcPhase(String applicationCode, Integer sdlcPhase);
}

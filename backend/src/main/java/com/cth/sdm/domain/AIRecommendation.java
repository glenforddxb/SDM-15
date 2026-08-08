package com.cth.sdm.domain;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "ai_recommendations")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AIRecommendation {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "document_metadata_id", nullable = false)
    private DocumentMetadata documentMetadata;

    @Column(columnDefinition = "TEXT")
    private String summary;

    @Column(name = "missing_sections", columnDefinition = "TEXT")
    private String missingSections;

    @Column(name = "compliance_score", nullable = false)
    private Double complianceScore;

    @Column(name = "suggested_improvements", columnDefinition = "TEXT")
    private String suggestedImprovements;

    @Column(name = "similar_documents", columnDefinition = "TEXT")
    private String similarDocuments;

    @Column(name = "risk_assessment", columnDefinition = "TEXT")
    private String riskAssessment;

    @Column(name = "quality_score", nullable = false)
    private Double qualityScore;

    @Column(name = "duplicate_detection", columnDefinition = "TEXT")
    private String duplicateDetection;
}

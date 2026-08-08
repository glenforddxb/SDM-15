package com.cth.sdm.domain;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "document_metadata")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DocumentMetadata {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "document_id", nullable = false, unique = true, length = 100)
    private String documentId;

    @Column(nullable = false, length = 20)
    private String version;

    @Column(name = "document_code", nullable = false, unique = true, length = 100)
    private String documentCode;

    @Column(nullable = false)
    private String filename;

    @Column(nullable = false, length = 50)
    private String status; // Uploaded, Validating, Processing, Indexed, Pending Approval, Approved, Rejected, Failed

    @Column(name = "owner_username", nullable = false, length = 100)
    private String ownerUsername;

    @Column(name = "application_code", nullable = false, length = 3)
    private String applicationCode;

    @Column(name = "sdlc_phase", nullable = false)
    private Integer sdlcPhase;

    @Column(name = "s3_uri", nullable = false, length = 512)
    private String s3Uri;

    @Column(name = "uploaded_at")
    private LocalDateTime uploadedAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
}

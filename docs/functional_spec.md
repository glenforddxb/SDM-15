# Software Development Document Environment (SDDE) - Functional Specification

## 1. Introduction & Application Configuration
The Software Development Document Environment (SDDE) is designed with deep configurability. System administrators can alter the global system title (e.g. "Software Governance Portal", "Software Development Document Environment") through the settings page, dynamically rendering the theme and branding across the React UI client.

---

## 2. SDLC Phases (1 to 7) & Deliverable Tracking
The system facilitates strict compliance tracking over seven sequential SDLC Phases. These phases are represented as tabbed panels inside the primary workbench:

1. **Phase 1: Initiation / Requirements Specification**
   - *Example Deliverables:* Business Case, Project Charter, SRS (Software Requirements Specification).
2. **Phase 2: System Architecture & Technical Design**
   - *Example Deliverables:* Architecture Guide, System Design Document, ERD Schemas.
3. **Phase 3: Core Implementation & Coding**
   - *Example Deliverables:* Code Repository Layout, API Contracts, Unit Test Plans.
4. **Phase 4: Integration & Quality Assurance**
   - *Example Deliverables:* SIT Test Cases, UAT Workbook, Test Coverage Reports.
5. **Phase 5: Security Review & Audit**
   - *Example Deliverables:* Penetration Test Results, Code Scan, OWASP Compliance Sheet.
6. **Phase 6: Ingestion & Deployment Planning**
   - *Example Deliverables:* Deployment Plan, Backup/Restore Policy, Server Manifest.
7. **Phase 7: Maintenance & Archival**
   - *Example Deliverables:* Administrator Guide, SLA reports, Decommissioning checklist.

Inside each tab, a user with Maker privileges can see outstanding deliverables, upload versions, preview files, and track the workflow status.

---

## 3. Dynamic Workflow States
Each document uploaded into SDDE flows through a standard Maker-Checker-Approver state machine.

```
 [ Maker Uploads File ]
           │
           ▼ (Status: Uploaded)
 [ Antivirus & OCR Validation ]
           │
           ▼ (Status: Processing)
 [ AI Evaluation & Indexing ]
           │
           ▼ (Status: Pending Checker) -> Checked by Checker
           │
           ▼ (Status: Pending Approval) -> Approved by Approver
           │
           ▼ (Status: Approved/Published)
```

### Participant Roles and Rules:
* **Maker:** Responsible for uploading document deliverables, triggering version upgrades, and adjusting metadata (App Code, SDLC Phase).
* **Checker:** Validates the structural completeness, reviews the auto-generated AI score, adds initial assessment review, and marks the document as "Checked".
* **Approver:** Has final sign-off power. Can preview the document inside the UI alongside the AI compliance score/recommendations sheet. Approver acts on the document to "Approve" or "Reject" (returning back to Uploaded status with a feedback note).
* **Auditor / Viewer:** Read-only access to all phases, audit reports, system settings, and recommendations.

---

## 4. Local RAG and Smart AI Features
SDDE implements a fully offline, enterprise-secured Local RAG (Retrieval-Augmented Generation) pipeline:
1. **Parser & Chunking:** Automatically segments standard office formats (PDF, Word, Excel, PowerPoint, XML, HTML, Text, ZIP, CSV) using the powerful Docling toolkit.
2. **AI scoring & Review:** Every uploaded document is processed automatically to provide:
   - *Summary:* Short executive abstract.
   - *Missing Sections:* Identifies sections required by templates.
   - *Compliance Score:* Rating (0-100) based on target template alignment.
   - *Suggested Improvements:* Recommended bullet points.
   - *Similar Documents:* Semantic links to previous designs.
   - *Risk Assessment:* Highlights potential bottlenecks.
   - *Duplicate Detection:* Identifies partial/total text overlaps.
3. **Semantic Chat & Search:** Users can query across the library using natural language, receiving citation footnotes pointing directly to the source document and version.

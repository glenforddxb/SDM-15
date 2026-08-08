# Software Development Document Environment (SDDE) - Architecture Guide

## 1. Executive Summary
The **Software Development Document Environment (SDDE)** is an enterprise-grade web application built to streamline software governance, artifact control, and local AI-driven analysis across the Software Development Lifecycle (SDLC). By organizing deliverables under configurable system names (e.g., Software Governance Portal, Document Management System), SDDE ensures strict regulatory compliance, granular authorization, semantic similarity searches using Local Retrieval-Augmented Generation (RAG), pluggable ingestion handlers, and robust automated workflows.

---

## 2. Component Architecture
The system utilizes a secure, decoupled microservices pattern comprising a Java Spring Boot backend core, a Python-based RAG AI service, a React SPA client, and distributed auxiliary systems.

```mermaid
graph TD
    Client[React + Vite Frontend Client] -->|HTTPS / REST / WS| API[Spring Boot Core Gateway]
    Client -->|Static Assets| ContentHost[Nginx / CDN]

    API -->|JPA / JDBC| PrimaryDB[(PostgreSQL / Oracle / SQL Server)]
    API -->|HTTP REST| AISvc[Python AI Microservice]
    API -->|S3 API| S3Store[(MinIO / AWS S3 Object Storage)]
    API -->|TCP / REST| ES[(Elasticsearch / OpenSearch)]
    API -->|AMQP| MQ[(RabbitMQ Message Queue)]

    AISvc -->|FAISS Storage| LocalFAISS[(FAISS Index files)]
    AISvc -->|HTTP REST| Ollama[Ollama Local Model Host]
    AISvc -->|CLI / Bind| Tesseract[Tesseract OCR Engine]
    AISvc -->|Socket| ClamAV[ClamAV Daemon]

    PluggableHandlers[Pickup Handlers: Folder, SFTP, REST] -->|Ingests File| API
```

---

## 3. Technology Stack

### Backend Core
* **Framework:** Spring Boot 3.4.1 (Java 21 LTS)
* **Web & Security:** Spring Security (JWT / OAuth2 / LDAP / Active Directory), Spring MVC, WebFlux
* **Database & Persistence:** Hibernate ORM, Spring Data JPA, HikariCP, Flyway migrations
* **Database Compatibility:** PostgreSQL 16+, Oracle DB 21c+, MS SQL Server 2022+
* **Asynchronous Integration:** RabbitMQ (AMQP 0-9-1)
* **Search Infrastructure:** Elasticsearch 8.x
* **Object Store Adapter:** AWS S3 SDK v2 / MinIO
* **Monitoring & Tracing:** Micrometer, Prometheus, OpenTelemetry Tracer, Spring Boot Actuator

### AI & Semantic Analysis Service
* **Language & Runtime:** Python 3.12, Gunicorn (WSGI Server), Flask / Gunicorn
* **Parsing Engine:** Docling (IBM Document Layout & Chunking)
* **Vector Store:** FAISS (Facebook AI Similarity Search)
* **Embeddings & Chat:** SentenceTransformers, Ollama local server (llama3.2:latest, nomic-embed-text)
* **Utility Engines:** Pytesseract (Tesseract OCR), `clamd` network library (ClamAV API)

### Frontend Client
* **Framework:** React 18, Vite 5, Tailwind CSS v3, Material UI (MUI) v5
* **State & Routing:** React Router v6, Axios, Chart.js / Recharts
* **Themes & Accessibility:** Tailwind Dark/Light modes, WCAG 2.1 compliance structures

---

## 4. Sequence Diagram: Document Processing Pipeline

The following sequence details how a document flows from upload to validation, antivirus check, OCR processing, metadata database record insertion, RabbitMQ queue notification, Python parsing, Local RAG vector indexing, and AI scoring:

```mermaid
sequenceDiagram
    autonumber
    actor Maker as Maker / Ingestion
    participant Core as Spring Boot Core
    participant Clam as ClamAV Scanner
    participant S3 as MinIO / S3 Object Storage
    participant DB as Relational Database
    participant MQ as RabbitMQ Queue
    participant AI as AI Microservice
    participant ES as Elasticsearch

    Maker->>Core: Upload Document (REST / Pluggable Handler)
    Core->>Clam: Validate & Scan File for Viruses
    Clam-->>Core: Scan Clean Confirmation
    Core->>S3: Stream File Binary to Object Store
    S3-->>Core: Object Handle URI
    Core->>DB: Persist Metadata (Status: Uploaded)
    Core->>MQ: Publish "DOCUMENT_UPLOADED" Event
    MQ-->>Core: Acknowledge Message

    Note over Core, AI: Asynchronous Processing Pipeline Starts
    MQ->>Core: Receive Ingestion Message
    Core->>Core: Update Status to "Processing"
    Core->>AI: Trigger Parse & Chunking (S3 URI)

    AI->>AI: Run Docling (Parser & Chunking)
    AI->>AI: Execute Tesseract OCR if PDF/Image Scanned
    AI->>AI: Generate nomic-embed-text Vectors
    AI->>AI: Update local FAISS index
    AI->>AI: Compute Summary, Compliance Score & Recommendations
    AI-->>Core: JSON Analysis Result & Embedding Matrix

    Core->>ES: Index Raw Content & Metadata
    Core->>DB: Save AI Recommendations, Summary & FAISS status
    Core->>DB: Transition Status to "Pending Approval"
```

---

## 5. Deployment Architecture

For high availability, resilience, and security, the application is deployed within private subnets behind a Load Balancer / Reverse Proxy.

```mermaid
graph TD
    User([Enterprise User]) -->|HTTPS:443| LB[Reverse Proxy / Nginx / Load Balancer]

    subgraph DMZ [Public facing DMZ]
        LB
    end

    subgraph PrivateApp [Private App Subnet]
        CoreCluster[Spring Boot App Cluster]
        AICluster[AI Gunicorn Service Cluster]
        OllamaNode[Ollama GPU Server]
    end

    subgraph DataTier [Secure Database Subnet]
        DBRepl[(Postgres / Oracle DB Master-Replica)]
        S3Repl[(MinIO Object Store Cluster)]
        ESCluster[(Elasticsearch Cluster)]
        RMQCluster[(RabbitMQ Cluster)]
    end

    LB -->|Port 8080| CoreCluster
    CoreCluster --> AICluster
    AICluster --> OllamaNode

    CoreCluster --> DBRepl
    CoreCluster --> S3Repl
    CoreCluster --> ESCluster
    CoreCluster --> RMQCluster
```

---

## 6. Security Architecture & OWASP Compliance
1. **Authentication Framework:**
   - Dual-mode (LDAP / Active Directory vs. Database Local Auth) configured via properties.
   - Session tokens generated using signed JWT containing roles & permissions.
   - Configurable MFA (using Time-based One-time Password - TOTP or Mocked SMS/Email Gateway) enabled using a simple UI toggle.
2. **Authorization Enforcement:**
   - Role-Based Access Control (RBAC) enforced on controllers via Spring `@PreAuthorize` and inside the React UI.
   - Strictly mapped roles: Admin, Maker, Checker, Approver, Viewer, Auditor.
3. **Data Protection:**
   - Transport Security: HTTPS strictly required for all internal/external communication.
   - Data at Rest: Encryption of credentials using BCrypt. Sensitive system properties encrypted via Jasypt.
4. **OWASP Top 10 Protections:**
   - *SQL Injection:* Completely mitigated by using Spring Data JPA Specification & Hibernate Parameterized Queries.
   - *XSS Prevention:* HTML-encoding values on output and sanitizing inputs via OWASP Java HTML Sanitizer.
   - *CSRF Protection:* Double Submit Cookie pattern or strictly isolated stateless JWT with SameSite cookies.
   - *Antivirus Upload Guard:* Files are streamed through a ClamAV daemon container prior to storage.
   - *Authentication Lockouts:* Automatically locks accounts for 24 hours after 5 failed authentication attempts.

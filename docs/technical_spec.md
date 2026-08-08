# Software Development Document Environment (SDDE) - Technical Specification

## 1. Backend Core & REST API Contracts
The Spring Boot Backend exposes a RESTful interface for document handling, security, workflows, auditing, configuration, and notification control.

### Authentication & Authorization (MFA & RBAC)
* `POST /api/auth/login`
  - *Request Body:* `{ "username": "admin", "password": "password" }`
  - *Response:* `{ "token": "JWT...", "mfaRequired": true, "tempToken": "..." }`
* `POST /api/auth/mfa/verify`
  - *Request Body:* `{ "tempToken": "...", "code": "123456" }`
  - *Response:* `{ "token": "JWT..." }`
* `POST /api/auth/reset-password`
* `GET /api/admin/users` (Admin only)
* `PUT /api/admin/roles/{roleId}/permissions` (Admin only)

### Document Management & Processing
* `POST /api/documents/upload`
  - *Form Data:* `file` (MultipartFile), `applicationCode` (3-char string), `sdlcPhase` (1-7), `version` (string)
  - *Response:* `DocumentMetadataDTO`
* `GET /api/documents/phases/{phase}`
* `GET /api/documents/{documentId}/preview`
* `POST /api/documents/{documentId}/workflow`
  - *Request Body:* `{ "action": "CHECK/APPROVE/REJECT", "comments": "string" }`
* `GET /api/documents/search`
  - *Parameters:* `query`, `type` (SEMANTIC / FULLTEXT)

### Audit & Reporting
* `GET /api/audit/logs`
* `GET /api/reports/generate`
  - *Parameters:* `format` (PDF / EXCEL / CSV), `type` (AUDIT / WORKFLOW / AI_RECOMMENDATION)

---

## 2. Dynamic Pluggable Ingestion Handlers
Document pickup handlers are implemented via a Strategy Pattern matching the `DocumentPickupHandler` interface:

```java
public interface DocumentPickupHandler {
    String getHandlerType(); // FOLDER, SFTP, REST, MESSAGE_QUEUE
    void configure(Map<String, String> properties);
    List<FilePayload> poll();
}
```

Adding a new handler (e.g., Cloud Storage) requires registering a new class annotated with `@Component` implementing the interface. Configured options are polled on schedules.

---

## 3. Asynchronous Event-Driven Architecture
Event-driven document validation, antivirus checking, and indexing processes utilize RabbitMQ.

```
 [Inbound Document File]
          │
          ▼ (Spring Controller)
 [Save Binary + DB Record (Status: Uploaded)] ──► Publish "document.uploaded"
                                                          │
                                                          ▼ (RabbitMQ Routing)
                                                 [RabbitListener Ingestion Worker]
                                                          │
                                                          ├──► Send to ClamAV Daemon
                                                          ├──► Send to AI Service (/parse)
                                                          ├──► Index in Elasticsearch
                                                          ▼
                                                 Update Status: "Pending Approval"
```

---

## 4. Local RAG Pipeline & Microservice Integration
The AI microservice communicates with the Spring backend over internal HTTPS.

```
   [Spring Ingestion Listener]
               │
               ▼ HTTP POST /analyze
   [Python Flask (Port 5000) Gunicorn Service]
               │
               ├──► 1. Save temp file, pass to Docling parser
               ├──► 2. Docling parses, outputs Markdown chunk trees
               ├──► 3. Slices text, generates nomic-embed-text embeddings
               ├──► 4. Appends vectors to local FAISS index file on disk
               ├──► 5. Prompts Local Ollama (llama3.2:latest) for compliance & risk
               ▼
   [Return analysis JSON & updated index status to Spring]
```

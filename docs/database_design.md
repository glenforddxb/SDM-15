# Software Development Document Environment (SDDE) - Database Design Document

## 1. Overview
The SDDE database is designed to operate on Oracle, PostgreSQL, or MS SQL Server with zero schema modification by utilizing Standard ANSI SQL, JPA hibernate native mappings, and database configuration flags. Database evolution is managed automatically using Flyway database migration scripts.

---

## 2. Entity-Relationship Diagram (ERD)

```mermaid
erDiagram
    USERS {
        Long id PK
        String username UK
        String password_hash
        String email
        String phone_number
        Boolean mfa_enabled
        String mfa_secret
        Boolean locked
        Integer failed_attempts
        Timestamp lock_time
        Timestamp password_expiry
        Boolean active
    }

    ROLES {
        Long id PK
        String name UK "Admin, Maker, Checker, Approver, Viewer, Auditor"
        String description
    }

    PERMISSIONS {
        Long id PK
        String code UK "READ_DOC, WRITE_DOC, APPROVE_DOC, ADMIN_CONFIG"
        String description
    }

    ROLE_PERMISSIONS {
        Long role_id FK
        Long permission_id FK
    }

    USER_ROLES {
        Long user_id FK
        Long role_id FK
    }

    DOCUMENT_METADATA {
        Long id PK
        String document_id UK "UUID"
        String version "e.g., 1.0"
        String document_code UK "e.g. ABC-P101-01"
        String filename
        String status "Uploaded, Validating, Processing, Indexed, Pending Approval, Approved, Rejected, Failed"
        String owner_username
        String application_code "3 chars e.g. ABC"
        Integer sdlc_phase "1 to 7"
        String s3_uri
        Timestamp uploaded_at
        Timestamp updated_at
    }

    AI_RECOMMENDATIONS {
        Long id PK
        Long document_metadata_id FK
        String summary CLOB
        String missing_sections CLOB
        Double compliance_score
        String suggested_improvements CLOB
        String similar_documents CLOB
        String risk_assessment CLOB
        Double quality_score
        String duplicate_detection CLOB
    }

    AUDIT_TRAILS {
        Long id PK
        Timestamp timestamp
        String username
        String ip_address
        String operation
        String old_value CLOB
        String new_value CLOB
        String file_name
        String approval_action
    }

    SYSTEM_CONFIG {
        Long id PK
        String config_key UK
        String config_value CLOB
        String description
    }

    NOTIFICATIONS {
        Long id PK
        String recipient
        String channel "EMAIL, SMS, IN_APP"
        String title
        String message CLOB
        Boolean sent
        Timestamp created_at
    }

    USERS ||--o{ USER_ROLES : "has"
    ROLES ||--o{ USER_ROLES : "assigned"
    ROLES ||--o{ ROLE_PERMISSIONS : "holds"
    PERMISSIONS ||--o{ ROLE_PERMISSIONS : "granted"
    DOCUMENT_METADATA ||--o| AI_RECOMMENDATIONS : "has"
```

---

## 3. Data Dictionary

### USERS
Tracks system user credentials, locking thresholds, MFA flags, and password security constraints.
* `id` (BIGINT, PK, Identity/Sequence): Unique internal user primary key.
* `username` (VARCHAR(100), Unique): Enterprise user identifier.
* `password_hash` (VARCHAR(255)): Cryptographically secure BCrypt password string.
* `email` (VARCHAR(255)): Email address used for alerts and email-based MFA.
* `phone_number` (VARCHAR(50)): Phone number for SMS notifications and SMS-based MFA.
* `mfa_enabled` (BOOLEAN/SMALLINT): Boolean toggle (MFA disabled/enabled).
* `mfa_secret` (VARCHAR(128)): Secret used to generate time-based OTP.
* `locked` (BOOLEAN/SMALLINT): Flag marking whether the account is temporarily locked.
* `failed_attempts` (INTEGER): Active count of consecutive login failures.
* `lock_time` (TIMESTAMP): Time when user account lock is initialized.
* `password_expiry` (TIMESTAMP): Expiry timestamp enforcing periodical updates (defaults to 90 days from creation).
* `active` (BOOLEAN/SMALLINT): Logical delete toggle.

### ROLES
Pre-defined access boundaries.
* `id` (BIGINT, PK, Identity/Sequence)
* `name` (VARCHAR(50), Unique): Role name. Value must be: `ROLE_ADMIN`, `ROLE_MAKER`, `ROLE_CHECKER`, `ROLE_APPROVER`, `ROLE_VIEWER`, `ROLE_AUDITOR`.
* `description` (VARCHAR(255)): High level description of the role responsibilities.

### PERMISSIONS
Granular permissions mapped directly to application operations.
* `id` (BIGINT, PK)
* `code` (VARCHAR(50), Unique): Permission descriptor (`READ_DOC`, `CREATE_DOC`, `CHECK_DOC`, `APPROVE_DOC`, `SYSTEM_ADMIN`, `AUDIT_VIEW`).
* `description` (VARCHAR(255))

### DOCUMENT_METADATA
Maintains strict version control and status tracking.
* `id` (BIGINT, PK)
* `document_id` (VARCHAR(100), Unique): Globally Unique UUID.
* `version` (VARCHAR(20)): Document version number (e.g. `1.0`, `1.1`, `2.0`).
* `document_code` (VARCHAR(100), Unique): Auto-incremented sequence code matching `[APP_CODE]-P[PHASE][INDEX]` (e.g. `PAY-P101`).
* `filename` (VARCHAR(255)): Original name of uploaded asset.
* `status` (VARCHAR(50)): One of: `Uploaded`, `Validating`, `Processing`, `Indexed`, `Pending Approval`, `Approved`, `Rejected`, `Failed`.
* `owner_username` (VARCHAR(100)): Owner/creator user.
* `application_code` (VARCHAR(3)): Application prefix (e.g., `PAY`, `CRM`, `ABC`).
* `sdlc_phase` (INTEGER): Integer 1 to 7 specifying the SDLC stage.
* `s3_uri` (VARCHAR(512)): URI of raw document stored in object store.
* `uploaded_at` (TIMESTAMP): System ingestion date.
* `updated_at` (TIMESTAMP): System modification date.

### AI_RECOMMENDATIONS
AI generated reports paired with document records.
* `id` (BIGINT, PK)
* `document_metadata_id` (BIGINT, FK): Cascading reference link to `DOCUMENT_METADATA`.
* `summary` (CLOB/TEXT): AI synthesized summarized overview.
* `missing_sections` (CLOB/TEXT): Missing sections or compliance gaps.
* `compliance_score` (DOUBLE PRECISION): Value from 0.00 to 100.00.
* `suggested_improvements` (CLOB/TEXT): Recommended edits.
* `similar_documents` (CLOB/TEXT): Semi-structured links to related system documents.
* `risk_assessment` (CLOB/TEXT): Categorized operational risks.
* `quality_score` (DOUBLE PRECISION): Structural quality rating.
* `duplicate_detection` (CLOB/TEXT): Near-duplicate detection match percentages.

### AUDIT_TRAILS
Secures enterprise action tracking.
* `id` (BIGINT, PK)
* `timestamp` (TIMESTAMP): Time when event occurred.
* `username` (VARCHAR(100)): Acting user.
* `ip_address` (VARCHAR(50)): Source client IP.
* `operation` (VARCHAR(100)): e.g. `LOGIN_SUCCESS`, `FILE_UPLOADED`, `DOCUMENT_APPROVED`.
* `old_value` (CLOB/TEXT): Previous attribute state JSON.
* `new_value` (CLOB/TEXT): New attribute state JSON.
* `file_name` (VARCHAR(255)): Relational document name reference if applicable.
* `approval_action` (VARCHAR(50)): Action descriptor (e.g., `CHECK`, `APPROVE`, `REJECT`).

### SYSTEM_CONFIG
Key-value pair dynamic setup parameters.
* `id` (BIGINT, PK)
* `config_key` (VARCHAR(100), Unique): Application parameter (e.g., `application.name`, `ldap.enabled`).
* `config_value` (CLOB/TEXT): Configuration parameters.
* `description` (VARCHAR(255))

---

## 4. Indexing & Optimization Strategy
1. **Primary Keys:** Clustered default index generated on all Table IDs.
2. **Unique Constraints:** Unique index on `USERS(username)`, `ROLES(name)`, `PERMISSIONS(code)`, `DOCUMENT_METADATA(document_code)`, `SYSTEM_CONFIG(config_key)`.
3. **Foreign Key Indexes:**
   - Index on `USER_ROLES(user_id, role_id)` for high performance authentication queries.
   - Index on `ROLE_PERMISSIONS(role_id, permission_id)` for user authorization validations.
   - Index on `DOCUMENT_METADATA(owner_username, status)` to query active workspace dashboards.
   - Index on `AI_RECOMMENDATIONS(document_metadata_id)` for rapid recommendations retrieval.
4. **Audit Trail Indexes:** Index on `AUDIT_TRAILS(timestamp, username)` to optimize enterprise dashboard queries and export routines.

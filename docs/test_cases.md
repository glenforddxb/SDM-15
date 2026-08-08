# Software Development Document Environment (SDDE) - Test Cases Specification

## 1. Authentication & Security (TC-AUTH)

### TC-AUTH-01: Multi-Factor Authentication Verification Flow
* **Description:** Verify that users cannot access resources if MFA is enabled until the correct TOTP verification code is submitted.
* **Pre-conditions:** User has `mfa_enabled = true` and `mfa_secret` initialized in the DB.
* **Steps:**
  1. Call `POST /api/auth/login` with username "admin" and password "password".
  2. Verify response contains `mfaRequired = true` and a `tempToken` string.
  3. Attempt `GET /api/documents/phases/1` with `tempToken` in headers. Verify access is denied (401 Unauthorized).
  4. Call `POST /api/auth/mfa/verify` with `tempToken` and the valid TOTP code.
  5. Verify response contains a complete, active JWT token.
* **Expected Result:** Proper isolation of unverified MFA sessions, successfully completed on valid submission.

### TC-AUTH-02: Account Lockout after Excessive Failures
* **Description:** Verify that accounts are locked after 5 failed authentication attempts.
* **Steps:**
  1. Call `POST /api/auth/login` 5 times using a valid username but an incorrect password.
  2. Verify that on the 5th attempt, the response states "Account locked".
  3. Query user DB table and confirm `locked` attribute is updated to `true`.
  4. Call `POST /api/auth/login` using the *correct* password.
  5. Verify that access is still denied while the lockout timer remains active.
* **Expected Result:** The account is locked instantly, and authentication is blocked.

---

## 2. Ingestion & Document Control (TC-DOC)

### TC-DOC-01: Automatic Document Code Generation
* **Description:** Verify that documents are automatically assigned sequential codes matching the target App Code and SDLC Phase.
* **Steps:**
  1. Post a new upload request for Application Code: `PAY`, Phase: `1`.
  2. Verify that the response document contains code: `PAY-P101` (representing Phase 1, Item 1).
  3. Upload another document for Application Code: `PAY`, Phase: `1`.
  4. Verify that the response document contains code: `PAY-P102`.
  5. Upload a document for Application Code: `PAY`, Phase: `2`.
  6. Verify that the response document contains code: `PAY-P201`.
* **Expected Result:** Document codes increment cleanly across App Codes and SDLC Phases.

### TC-DOC-02: Automatic Pluggable Folder Ingestion Handler
* **Description:** Verify that files copied into the scanned folder are automatically ingested and mapped to DB metadata.
* **Steps:**
  1. Start backend with folder handler active pointing to `/tmp/sdde-inbound`.
  2. Copy file `CRM-P3_v1.0_SystemDesign.pdf` into `/tmp/sdde-inbound`.
  3. Verify that the file is picked up and deleted from `/tmp/sdde-inbound` within the polling cycle.
  4. Query the documents table.
  5. Verify that a new database entry exists with Code `CRM-P301`, Phase `3`, Version `1.0`, and status is `Processing` or `Indexed`.
* **Expected Result:** The poller successfully parses filename parameters, ingests the document, and launches processing.

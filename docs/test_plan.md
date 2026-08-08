# Software Development Document Environment (SDDE) - Test Plan

## 1. Objectives
The objective of this Test Plan is to outline the strategy, environment, tools, and pass/fail thresholds for verifying the Software Development Document Environment (SDDE). Testing covers backend unit/integration tests, AI pipeline validation, security/vulnerability testing, performance testing, and full end-to-end integration flow checkups.

---

## 2. Scope & Target Areas

### Unit & Integration Testing
* **Spring Boot Core:** Validate repositories, service layers, Pluggable Ingestion polling, flow state-machine logic, and standard security filters.
* **AI Microservice:** Validate Docling parsing endpoints, sentence embeddings, FAISS indices saving/loading, and Ollama streaming query mock.

### Security Testing
* **Authentication Controls:** Test brute force protection lockout (5 failed logins), LDAP fallback mechanisms, and password expiry policies.
* **OWASP Vulnerability Protections:** Validate SQL Injection resistance, input XSS encoding, and JWT signature tampering rejection.
* **Upload Security:** Confirm that infected documents uploaded are trapped and blocked via the ClamAV scanning integration.

### Functional Testing
* **SDLC Phase Dashboard:** Verify that files uploaded are appropriately compartmentalized in Phase tabs 1-7.
* **Reports Engine:** Verify that Excel, CSV, and PDF report downloads contain valid, uncorrupted, and well-formed compliance data structures.

---

## 3. Test Tools
* **Backend:** JUnit 5, Mockito, Spring Boot Test, H2 / Testcontainers.
* **Python AI microservice:** PyTest, HTTP mock client.
* **Performance:** Apache JMeter / Locust.
* **Security:** OWASP ZAP (Zed Attack Proxy).

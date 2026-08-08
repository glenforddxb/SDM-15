# Software Development Document Environment (SDDE) - Administrator Guide

## 1. System Settings & Custom App Branding
The application's structural name, dashboard KPIs, themes, and branding are controlled through the system administration configurations. Navigate to **Administration -> Application Settings** to adjust:
* **Application Title:** Change "Software Development Document Environment" to "Software Governance Portal" or "Document Management System" to instantly update UI headers, titles, and report footers.
* **Database Target Engine:** Configure profiles for database targets (`PostgreSQL`, `Oracle`, `SQL Server`).
* **S3 Bucket Configuration:** Target credentials, folder layouts, and archiving constraints.

---

## 2. Authentication Strategy & Active Directory Configurations
The system supports simultaneous or toggled internal and external (LDAP/Active Directory) user databases.
Configure LDAP under **Administration -> Authentication Config**:
```yaml
ldap.url: ldap://ldap.enterprise.com:389
ldap.base: dc=enterprise,dc=com
ldap.user-dn-pattern: uid={0},ou=people
```
* **Password Expiration Policy:** Configure password limits (e.g. 90 days), after which users are prompted to perform a secure self-service password reset.
* **Account Lockout Policy:** Limits failed login attempts to 5. After the threshold is breached, the account status switches to `locked=true` for 24 hours. The administrator can manually unlock users under the **User Management** screen.
* **MFA Controls:** Toggle SMS-based or Email-based Multi-Factor Authentication globally or per-user.

---

## 3. Pluggable Ingestion Handler Admin
Under **Administration -> Document Ingestion**, configure pollers for automatic document pickup.
Supported configs:
* **Folder Ingestion:** Polling interval, absolute target path on server disk.
* **SFTP Connection:** Host, port, username, private key location, target inbox subdirectory.
* **RabbitMQ Queue Ingestion:** Target queue name, routing keys, format expectations.

---

## 4. Monitoring & Logs Inspection
* **Audit Logs:** Every action tracks actor, source IP, timestamp, target file, operation type, and exact JSON structural difference (Old Value vs. New Value). Audit screens allow filtering by user, date, or target action.
* **System Metrics:** Access Prometheus scraping endpoints at `http://localhost:8080/actuator/prometheus` to monitor heap allocations, transaction throughput, thread state, and active DB connections.

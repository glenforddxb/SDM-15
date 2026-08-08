-- V2__seed_data.sql
-- Default seed records for enterprise-grade deployment

-- 1. Insert Core System Roles
INSERT INTO roles (name, description) VALUES
('ROLE_ADMIN', 'System Administrator - Full platform configuration access'),
('ROLE_MAKER', 'Document Creator - Uploads deliverables and starts workflows'),
('ROLE_CHECKER', 'Quality Checker - Validates document structural completeness'),
('ROLE_APPROVER', 'Approving Officer - Final signoff on documents'),
('ROLE_VIEWER', 'Regular Viewer - Read-only workspace access'),
('ROLE_AUDITOR', 'Compliance Auditor - Inspects security logs and audit trails');

-- 2. Insert Core Application Permissions
INSERT INTO permissions (code, description) VALUES
('READ_DOC', 'Allows reading document deliverables'),
('CREATE_DOC', 'Allows uploading and editing documents'),
('CHECK_DOC', 'Allows reviewing and updating checked statuses'),
('APPROVE_DOC', 'Allows final approval/rejection of documents'),
('SYSTEM_ADMIN', 'Allows changing general application configuration variables'),
('AUDIT_VIEW', 'Allows viewing audit logs, system charts, and operational histories');

-- 3. Map Role Permissions
-- ROLE_ADMIN gets all permissions
INSERT INTO role_permissions (role_id, permission_id) VALUES
(1, 1), (1, 2), (1, 3), (1, 4), (1, 5), (1, 6);

-- ROLE_MAKER gets READ_DOC, CREATE_DOC
INSERT INTO role_permissions (role_id, permission_id) VALUES
(2, 1), (2, 2);

-- ROLE_CHECKER gets READ_DOC, CHECK_DOC
INSERT INTO role_permissions (role_id, permission_id) VALUES
(3, 1), (3, 3);

-- ROLE_APPROVER gets READ_DOC, APPROVE_DOC
INSERT INTO role_permissions (role_id, permission_id) VALUES
(4, 1), (4, 4);

-- ROLE_VIEWER gets READ_DOC
INSERT INTO role_permissions (role_id, permission_id) VALUES
(5, 1);

-- ROLE_AUDITOR gets READ_DOC, AUDIT_VIEW
INSERT INTO role_permissions (role_id, permission_id) VALUES
(6, 1), (6, 6);

-- 4. Seed Default Active Users
-- Default password: '$2a$10$8.UnVuG9shgY3WvFmI3GPuQdfE1D9.P2f2pU1fPz4S2oI8p6N.W42' (BCrypt for "password")
INSERT INTO users (username, password_hash, email, phone_number, mfa_enabled, mfa_secret, locked, failed_attempts, password_expiry, active) VALUES
('admin', '$2a$10$8.UnVuG9shgY3WvFmI3GPuQdfE1D9.P2f2pU1fPz4S2oI8p6N.W42', 'admin@cth.com', '+15550100', FALSE, 'GEZDGNBVGY3TQOJQ', FALSE, 0, '2026-12-31 23:59:59', TRUE),
('maker', '$2a$10$8.UnVuG9shgY3WvFmI3GPuQdfE1D9.P2f2pU1fPz4S2oI8p6N.W42', 'maker@cth.com', '+15550101', FALSE, 'GEZDGNBVGY3TQOJQ', FALSE, 0, '2026-12-31 23:59:59', TRUE),
('checker', '$2a$10$8.UnVuG9shgY3WvFmI3GPuQdfE1D9.P2f2pU1fPz4S2oI8p6N.W42', 'checker@cth.com', '+15550102', FALSE, 'GEZDGNBVGY3TQOJQ', FALSE, 0, '2026-12-31 23:59:59', TRUE),
('approver', '$2a$10$8.UnVuG9shgY3WvFmI3GPuQdfE1D9.P2f2pU1fPz4S2oI8p6N.W42', 'approver@cth.com', '+15550103', FALSE, 'GEZDGNBVGY3TQOJQ', FALSE, 0, '2026-12-31 23:59:59', TRUE),
('viewer', '$2a$10$8.UnVuG9shgY3WvFmI3GPuQdfE1D9.P2f2pU1fPz4S2oI8p6N.W42', 'viewer@cth.com', '+15550104', FALSE, 'GEZDGNBVGY3TQOJQ', FALSE, 0, '2026-12-31 23:59:59', TRUE),
('auditor', '$2a$10$8.UnVuG9shgY3WvFmI3GPuQdfE1D9.P2f2pU1fPz4S2oI8p6N.W42', 'auditor@cth.com', '+15550105', FALSE, 'GEZDGNBVGY3TQOJQ', FALSE, 0, '2026-12-31 23:59:59', TRUE);

-- 5. Link Users with Roles
INSERT INTO user_roles (user_id, role_id) VALUES
(1, 1), -- admin has ROLE_ADMIN
(2, 2), -- maker has ROLE_MAKER
(3, 3), -- checker has ROLE_CHECKER
(4, 4), -- approver has ROLE_APPROVER
(5, 5), -- viewer has ROLE_VIEWER
(6, 6); -- auditor has ROLE_AUDITOR

-- 6. Insert Core System Configurations
INSERT INTO system_config (config_key, config_value, description) VALUES
('application.name', 'Software Development Document Environment', 'Dynamic custom portal app name used across the headers and documentation generators'),
('authentication.type', 'INTERNAL', 'Can toggle to LDAP or ACTIVE_DIRECTORY'),
('mfa.toggle.enabled', 'false', 'Toggles global mandatory MFA verify step (true / false)'),
('ai.ollama.endpoint', 'http://localhost:11434', 'Default URL of local Ollama server hosting LLM models'),
('ai.model.chat', 'llama3.2:latest', 'Active LLM Chat Model'),
('ai.model.embedding', 'nomic-embed-text', 'Active Embedding Vector model'),
('clamav.host', 'localhost', 'IP or hostname of ClamAV Daemon service'),
('clamav.port', '3310', 'Socket port of ClamAV daemon container'),
('pickup.folder.enabled', 'true', 'Toggle automatic folder poller ingestion'),
('pickup.folder.path', '/tmp/sdde-pickup', 'Target local folder path for automated document polling');

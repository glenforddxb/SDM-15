# Software Development Document Environment (SDDE) - User Guide

## 1. Accessing the Application
Open your web browser and navigate to the application URL (default: `http://localhost:5173`). Enter your system username and password. If Multi-Factor Authentication (MFA) is enabled for your profile, check your email or SMS message queue for the one-time registration code, enter it in the login step, and click **Submit**.

---

## 2. Navigating the Interactive Dashboard
Upon login, you are greeted by the main workspace dashboard, highlighting:
* **KPI Metric Cards:** Total Active Documents, Pending Approvals, Average AI Compliance Rating, and System Security Status.
* **Approval Queue:** Quick links to items awaiting your check or sign-off.
* **AI Recommendations Feed:** Summarized insight feeds highlighting critical compliance issues across recently updated documents.
* **System Theme Toggle:** Switch seamlessly between **Light Mode** and **Dark Mode** via the upper-right control menu.

---

## 3. Document Ingestion, State Control, and SDLC Mapping
To register a new document within your SDLC project structure:
1. Click on **Document Upload** or navigate to any of the **SDLC Phase Tabs (1-7)**.
2. Select your application code (e.g. `PAY`, `CRM`, `ABC`) and target phase.
3. Choose the local document file (e.g., `.docx`, `.pdf`, `.xlsx`, `.zip`) and specify the version identifier (e.g. `1.0`).
4. Click **Ingest**.

Once uploaded, the status transitions to **Uploaded** -> **Processing** (Antivirus & OCR parsing phase) -> **Indexed / Pending Approval** (once Docling, FAISS index updates, and Ollama assessments complete).

---

## 4. Interaction with AI Chat & Recommendations Panel
Beside each indexed document, click **AI Recommendations** to view:
* **Document Summary:** An automated summary highlighting core achievements.
* **Gaps & Warnings:** A detailed list of missing required sections or template sections.
* **Suggested Improvements:** Specific actionable writing improvements.
* **Semantic Vector Search:** Ask question queries using natural language in the Chat window. The system searches local vector space using FAISS and prompts the Ollama assistant, returning context-specific answers along with exact line/section citations.

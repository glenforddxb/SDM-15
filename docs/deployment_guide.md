# Software Development Document Environment (SDDE) - Deployment Guide

## 1. Overview
SDDE is configured for deployment using standard Docker and Docker Compose stacks. This guide explains how to set up, secure, and run the system on Linux (Docker/bash) and Windows (PowerShell/bat).

---

## 2. Prerequisites
- Docker (v24.0.0+)
- Docker Compose (v2.20.0+)
- JDK 21 (For native local compilation if necessary)
- Maven 3.9+ (For local backend building)
- Node.js v18+ & npm (For compiling frontend static assets)

---

## 3. Directory Orchestration
The project is built around the following directory hierarchy:
- `/backend`: Core Spring Boot enterprise service.
- `/ai-service`: AI processing, FAISS, and Docling microservice.
- `/frontend`: SPA React static client.
- `/docs`: Markdown specification files, databases, and deployment runbooks.

---

## 4. Launching Using Docker Compose

1. **Verify Ollama Configuration:**
   Ensure your local Ollama server is running. If running within Docker, make sure you pull the required models first:
   ```bash
   docker exec -it ollama ollama pull llama3.2:latest
   docker exec -it ollama ollama pull nomic-embed-text
   ```

2. **Run System Initialization Scripts:**
   To build and start all containers, execute the provided platform script:
   - On Linux/macOS:
     ```bash
     chmod +x build.sh start.sh test.sh
     ./build.sh
     ./start.sh
     ```
   - On Windows:
     ```cmd
     build.bat
     start.bat
     ```

3. **Port Assignments:**
   - **React UI Portal:** `http://localhost:5173`
   - **Spring Boot Backend Gateway:** `http://localhost:8080` (Swagger docs: `/swagger-ui/index.html`)
   - **AI Gunicorn Service:** `http://localhost:5000`
   - **MinIO S3 Administration Console:** `http://localhost:9001` (S3 API: `9000`)
   - **Elasticsearch API:** `http://localhost:9200`
   - **RabbitMQ Dashboard:** `http://localhost:15672`
   - **Grafana Metrics Dashboard:** `http://localhost:3000`
   - **Prometheus Collector:** `http://localhost:9090`

#!/bin/bash
# SDDE Service Launch Script
set -e

echo "=== Pulling container images and running Docker Compose ==="
docker-compose up --build -d

echo "=== Services starting in background... ==="
echo "Access React App: http://localhost:3000"
echo "Access Backend Swagger API: http://localhost:8080/swagger-ui/index.html"

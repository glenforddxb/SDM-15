#!/bin/bash
# SDDE Build Orchestration script
set -e

echo "=== Packaging Backend Spring Boot App ==="
mvn -f backend/pom.xml clean package -DskipTests

echo "=== Standard compilation and syntax checks passed successfully ==="

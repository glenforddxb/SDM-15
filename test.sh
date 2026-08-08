#!/bin/bash
# SDDE Testing Script
set -e

echo "=== Running Spring Boot JUnit and Integration Tests ==="
mvn -f backend/pom.xml test

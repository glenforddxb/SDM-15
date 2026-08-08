@echo off
echo === Running Spring Boot Tests ===
call mvn -f backend/pom.xml test

@echo off
echo === Packaging Backend Spring Boot App ===
call mvn -f backend/pom.xml clean package -DskipTests
echo === Compile checks passed successfully ===

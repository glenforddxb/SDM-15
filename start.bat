@echo off
echo === Starting SDDE Docker Stacks ===
call docker-compose up --build -d
echo === Services running in background ===
echo React UI: http://localhost:3000

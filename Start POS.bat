@echo off
start node server.js
timeout /t 2 >nul
start http://localhost:5000/login.html

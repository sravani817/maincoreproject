# Crime Records Management System (CRMS) - Project Overview

## 1. Introduction
The Crime Records Management System (CRMS) is a centralized web-based application built to securely manage and track police records, First Information Reports (FIRs), and citizen complaints. It bridges the gap between law enforcement agencies and citizens by digitizing manual records, reducing response times, and ensuring better transparency.

## 2. Key Problems Addressed
* **Manual Record-Keeping:** Eliminates data loss and misplaced files typical of physical ledgers.
* **Citizen Inconvenience:** Allows citizens to file complaints online without visiting a police station.
* **Tracking & Status Updates:** Provides a transparent mechanism for citizens to track their complaint's progress.
* **Data Security:** Secures sensitive civilian and case information from unauthorized access.
* **Slow Data Retrieval:** Enables rapid searching of historical data and repeat offenders.

## 3. Stakeholders & User Roles
* **Citizens (Applicants):** File complaints online and track progress via a public-facing website.
* **Police Officers:** Review incoming digital complaints, convert valid claims to FIRs, and update ongoing investigation statuses using secure logged sessions.
* **Administrators / Chiefs:** Track branch performance, view open FIRs/complaints globally, manage personnel, and maintain database hygiene (including deleting invalid FIRs).

## 4. Key Modules & Features
1. **User Authentication Module:** Secure endpoints using JSON Web Tokens (JWT) for role-based access control (protecting officer and admin routes).
2. **Complaint Management Module:** Publicly open for submissions by citizens, but strictly restricted for status modifications.
3. **FIR Management Module:** Protected endpoints for officers to register, track, update, and selectively delete (admins only) active investigations.
4. **Dashboard & Statistics Module:** Aggregates database entries to provide a real-time snapshot of the station's burden for officers and admins.

## 5. Technology Stack
* **Architecture:** RESTful MVP (Model-View-Presenter) Architecture
* **Backend Framework:** Python with Flask Ecosystem (Flask-CORS, Flask-SQLAlchemy)
* **Database:** Relational SQLite (for local deployments) / PostgreSQL (for wide-scale)
* **Frontend:** Web browser interfaces rendering data via DOM manipulation
* **Security:** JWT (JSON Web Tokens) for authentication, BCrypt / PBKDF2 for password hashing

## 6. System Architecture
The system logic structure is bridged by RESTful services:
* **Client Layer:** Web browser interfaces for citizens and dashboards for officers/admins.
* **Service Layer:** Flask API receiving HTTP payloads, managing routing rules, handling JWT processing logic, and SQLAlchemy model validations.
* **Data Layer:** Relational SQLite Database providing atomic ACID compliance for criminal tracking records.

## 7. Data Entities
* **User:** Handles identity validation, roles (Admin / Officer), and authentication credentials.
* **FIR (First Information Report):** Tracks active cases, linked to specific officers, with statuses (Open/Closed).
* **Complaint:** Standalone entity for citizen submissions, which can be evaluated and converted into FIRs.

## 8. Development Methodology
* **Process Model:** Agile Model, focusing on iterative and incremental development with continuous user feedback.
* **Timeline Estimation:** Estimated at ~5.0 Person-Months using the COCOMO model.
* **Risk Management:** Mitigates database corruption via scheduled backups and token theft via 24-hour expiration limits.

# Crime Records Management System (CRMS)

## Overview
The Crime Records Management System (CRMS) is a centralized web-based application built to securely manage and track police records, First Information Reports (FIRs), and citizen complaints. It bridges the gap between law enforcement agencies and citizens by digitizing manual records, reducing response times, and ensuring better transparency.

## Key Features
* **Complaint Management:** Allows citizens to file complaints online without visiting a police station and track their progress.
* **FIR Management:** Enables police officers to review complaints, convert valid claims to FIRs, and update investigation statuses.
* **Dashboard & Statistics:** Provides a real-time snapshot of case statuses and database entries for officers and administrators.
* **Role-Based Access Control:** Secure endpoints using JSON Web Tokens (JWT) for citizens, police officers, and administrators.

## Technology Stack
* **Backend:** Python with Flask (Flask-CORS, Flask-SQLAlchemy)
* **Database:** SQLite (local) / PostgreSQL (production)
* **Frontend:** Web browser interfaces (HTML/CSS/JS)
* **Security:** JWT for authentication, BCrypt / PBKDF2 for password hashing

## Project Structure
* `frontend/`: Contains the frontend web application files.
* `backend/`: Contains the Flask API, routing, and database models.
* `Project_Overview.md`: Detailed system architecture and development methodology.

## Getting Started

### Prerequisites
* Python 3.x
* Node.js & npm (for report generation tools)

### Installation & Execution
1. **Backend Setup:**
   Navigate to the `backend` directory, install Python dependencies (e.g., `pip install -r requirements.txt`), and start the Flask server.
2. **Frontend Setup:**
   Navigate to the `frontend` directory and serve the static files or open the main HTML file in your browser.

## Documentation
Additional project documentation, reports, and architecture details can be found in `Project_Overview.md` and the generated PDF reports within the repository.

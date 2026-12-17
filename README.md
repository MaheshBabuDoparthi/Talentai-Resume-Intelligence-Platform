# ResumeXtracters — AI-Powered Resume Screening & Candidate Management Platform

A production-ready full-stack AI recruitment platform featuring a dark obsidian & luminous violet-indigo glassmorphic interface, real PDF/DOCX parsing, explainable AI + rule-based candidate scoring, JWT authentication, and full candidate/job management.

## Architecture
- **Frontend**: React 18, Vite, Tailwind CSS, React Router v6, Lucide React, Framer Motion, Axios, Recharts
- **Backend**: Python Flask, Flask-SQLAlchemy, Flask-JWT-Extended, PyMuPDF (`fitz`) / `pdfplumber`, `python-docx`, Werkzeug
- **Database**: SQLite (`resumextracters.db`) out of the box; PostgreSQL-ready via `DATABASE_URL`

## Quick Start

### 1. Backend Setup
```bash
cd backend
python -m venv venv
# Windows: venv\Scripts\activate
# macOS/Linux: source venv/bin/activate
pip install -r requirements.txt
cp ../.env.example .env
python seed.py   # Optional: seeds demo user, jobs, and sample candidates
python app.py
```
Backend runs on `http://localhost:5000`.

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
Frontend runs on `http://localhost:5173`.

### Demo Credentials (after running `python seed.py`)
- **Email**: `recruiter@resumextracters.ai`
- **Password**: `DemoPass123!`

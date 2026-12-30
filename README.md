# AI Student Performance Predictor

A beginner-friendly full-stack starter project for analysing academic progress and generating **support-oriented estimates** from attendance, internal marks, assignment completion and previous results.

## Stack
- Frontend: React + Vite
- Backend: Node.js + Express
- ML service: Python + Flask + scikit-learn
- Demo storage: in-memory sample records (replace with MongoDB for a real deployment)

## Run locally

### 1. Start the ML service
```bash
cd ml-service
python -m venv .venv
# Windows:
.venv\Scripts\activate
# macOS/Linux:
source .venv/bin/activate
pip install -r requirements.txt
python app.py
```
It runs at `http://localhost:5001`.

### 2. Start the backend (new terminal)
```bash
cd backend
npm install
npm run dev
```
It runs at `http://localhost:5000`.

### 3. Start the frontend (new terminal)
```bash
cd frontend
npm install
npm run dev
```
Open the local URL shown by Vite (usually `http://localhost:5173`).

## What is included
- Student list and academic overview dashboard
- Student detail selection
- Attendance, internal assessment and assignment indicators
- ML prediction request through the Express API to the Python service
- Clear support labels and suggestions

## Important limitations
- The included training dataset is **synthetic demonstration data**, not real student records.
- Predictions are learning/demo estimates, not grades or official academic decisions.
- Do not use this demo to rank, punish, admit, or deny opportunities to students.
- Before any real use, obtain appropriate consent, protect student data, validate the model on representative held-out data, monitor errors and have educators review every recommendation.
- Authentication, role-based permissions, MongoDB persistence, audit logs and deployment hardening are not included in this starter.

## Project structure
```text
ai_student_performance_predictor/
├── frontend/
├── backend/
└── ml-service/
```

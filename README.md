# Prescription Service

Manages prescriptions for the Hospital Management System.

## Features
- Create prescriptions (requires appointment_id)
- Read prescriptions by patient/appointment
- JSONB medications field

## Tech Stack
Node.js 18, Express, PostgreSQL, Swagger

## Quick Start
```bash
npm install
cp .env.example .env
npm start
```

## API Endpoints
- `POST /v1/prescriptions` - Create prescription
- `GET /v1/prescriptions` - Get all prescriptions
- `GET /v1/prescriptions/:id` - Get by ID
- `GET /v1/prescriptions/patient/:patient_id` - Get by patient
- `GET /v1/prescriptions/appointment/:appointment_id` - Get by appointment

## Database Schema
```sql
CREATE TABLE prescriptions (
  prescription_id SERIAL PRIMARY KEY,
  appointment_id INTEGER,
  patient_id INTEGER,
  doctor_id INTEGER,
  medications JSONB,
  diagnosis TEXT,
  notes TEXT,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);
```

## License
MIT

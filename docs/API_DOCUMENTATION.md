# CareConnect – REST API Documentation

## 1. Project Overview

CareConnect is a Mini Clinic Management System that allows administrators, doctors and patients to manage clinic operations through a web application.

## 2. Base URL

```text
http://localhost:5000/api
```

## 3. User Roles

| Role | Permissions |
|---|---|
| Admin | Manage doctors, view patients and appointments, view dashboard statistics |
| Doctor | Manage appointments, update availability and leave dates, add consultations |
| Patient | Register, log in, view doctors, book and cancel appointments, view consultations |

## 4. Authentication APIs

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/auth/register` | Register a new patient | Public |
| POST | `/auth/login` | Login user | Public |

### Patient Registration Request

```json
{
  "name": "Priya Sharma",
  "email": "priya@gmail.com",
  "password": "Patient@123",
  "phone": "9876543210"
}
```

### Login Request

```json
{
  "email": "priya@gmail.com",
  "password": "Patient@123"
}
```

Successful login returns a JWT token and user information.

## 5. Doctor Management APIs

| Method | Endpoint | Description | Access |
|---|---|---|---|
| GET | `/doctors` | View active doctors | Public |
| POST | `/doctors` | Add a new doctor | Admin |
| PATCH | `/doctors/:id/deactivate` | Deactivate a doctor | Admin |
| PATCH | `/doctors/:id/availability` | Update doctor's weekly working days | Admin |
| PATCH | `/doctors/availability/leave` | Add or remove a doctor's leave date | Doctor |

### Add Doctor Request

```json
{
  "name": "Rahul Sharma",
  "email": "rahul@careconnect.com",
  "password": "Doctor@123",
  "specialization": "Cardiology",
  "department": "Cardiology",
  "qualification": "MBBS, MD",
  "experience": 5,
  "consultationFee": 500,
  "availableDays": [
    "Monday",
    "Wednesday",
    "Friday"
  ]
}
```

### Update Weekly Availability Request

```json
{
  "availableDays": [
    "Tuesday",
    "Thursday",
    "Saturday"
  ]
}
```

### Doctor Leave Request

Add a leave date:

```json
{
  "date": "2027-01-15",
  "action": "add"
}
```

Remove a leave date:

```json
{
  "date": "2027-01-15",
  "action": "remove"
}
```

## 6. Patient Management APIs

| Method | Endpoint | Description | Access |
|---|---|---|---|
| GET | `/admin/patients` | View all registered patients | Admin |

## 7. Appointment Management APIs

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/appointments` | Book an appointment | Patient |
| GET | `/appointments/patient` | View own appointments | Patient |
| PATCH | `/appointments/:id/cancel` | Cancel an appointment | Patient |
| GET | `/appointments/doctor` | View assigned appointments | Doctor |
| PATCH | `/appointments/:id/status` | Approve or reject appointment | Doctor |
| GET | `/appointments/admin/all` | View all appointments | Admin |

### Book Appointment Request

```json
{
  "doctorId": "DOCTOR_OBJECT_ID",
  "appointmentDate": "2027-01-15",
  "appointmentTime": "10:00",
  "reason": "Regular health checkup"
}
```

### Update Appointment Status Request

```json
{
  "status": "approved"
}
```

Possible appointment statuses:

- pending
- approved
- rejected
- cancelled
- completed

### Appointment Validation

The system checks:

- Whether the selected doctor exists and is active.
- Whether the selected date is valid and in the future.
- Whether the doctor works on the selected weekday.
- Whether the doctor has marked that date as leave.
- Whether the selected doctor, date and time slot are already booked.

## 8. Consultation Management APIs

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/consultations` | Add consultation details | Doctor |
| GET | `/consultations/patient` | View patient's consultations | Patient |

### Add Consultation Request

```json
{
  "appointmentId": "APPOINTMENT_OBJECT_ID",
  "notes": "Patient is responding well to treatment.",
  "diagnosis": "General infection",
  "prescription": "Demo prescription"
}
```

Saving a consultation automatically marks the associated appointment as completed.

## 9. Admin Dashboard API

| Method | Endpoint | Description | Access |
|---|---|---|---|
| GET | `/admin/dashboard` | View clinic statistics and recent appointments | Admin |

Dashboard statistics include:

- Total patients
- Active doctors
- Total appointments
- Pending appointments
- Completed appointments
- Recent appointments

## 10. Authentication Header

All protected APIs require a JWT token in the request header.

```text
Authorization: Bearer YOUR_JWT_TOKEN
```

The backend verifies the token and checks the user's role before allowing access.

## 11. Technologies Used

### Frontend
- React.js
- Bootstrap
- Axios
- React Router DOM

### Backend
- Node.js
- Express.js
- Mongoose
- JWT Authentication
- bcryptjs

### Database
- MongoDB Atlas

### Development and Testing
- Visual Studio Code
- Postman
- Git and GitHub

## 12. Security Features

- Password hashing using bcryptjs.
- JWT-based authentication.
- Role-based access control.
- Protected frontend routes.
- Backend authorization middleware.
- Server-side appointment validation.
- Prevention of duplicate appointment bookings.

## 13. Project Structure

```text
Clinic-Management-System/
├── client/
│   └── src/
├── server/
│   └── src/
├── docs/
│   └── API_DOCUMENTATION.md
├── postman/
└── screenshots/
```

## 14. Running the Project

### Start Backend

```bash
cd server
npm install
npm run dev
```

### Start Frontend

```bash
cd client
npm install
npm run dev
```

Configure the MongoDB connection string and JWT secret in the server `.env` file before starting the backend.
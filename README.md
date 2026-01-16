# Vyas Room Booking System

Vyas is a modern, full-stack room booking system designed to streamline the management of room processing, availability checking, and booking requests. It features a robust backend for secure data handling and a dynamic frontend for a seamless user experience.

## 🚀 Technologies

### Backend
- **Java 17**
- **Spring Boot** (Web, Data JPA, Security)
- **PostgreSQL** (Database)
- **JWT** (Authentication)
- **Lombok** (Code reduction)
- **iText7** (PDF Generation)
- **Dotenv** (Environment Management)

### Frontend
- **React 19**
- **Vite**
- **Vanilla CSS** (Custom Styling)
- **Context API** (State Management)

## ✨ Features

- **User Authentication**: Secure Login/Logout with JWT-based session management.
- **Room Availability**: Real-time availability checking with visual schedules.
- **Booking System**: 
    - interactive cart for managing multiple booking requests.
    - Approval workflow (User requests -> Admin checks -> Approve/Reject).
- **Admin Dashboard**:
    - Manage Rooms (Create, Delete).
    - Manage Holidays and Maintenance schedules.
    - User Management.
    - View System Statistics.
- **User Dashboard**: View personal booking history and current request status.

## 🛠️ Setup Instructions

### Prerequisites
- Java 17+ installed.
- Node.js and npm installed.
- PostgreSQL database running.

### Backend Setup
1. Navigate to the `backend` directory:
   ```bash
   cd backend
   ```
2. Create a `.env` file in the root of `backend` (or `src/main/resources`) based on `.env.example`:
   ```env
   DB_URL=jdbc:postgresql://localhost:5432/your_db_name
   DB_USERNAME=your_username
   DB_PASSWORD=your_password
   ```
3. Run the application:
   ```bash
   ./mvnw spring-boot:run
   ```
   The backend will start on `http://localhost:8080`.

### Frontend Setup
1. Navigate to the `frontend` directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
   The frontend will be available at `http://localhost:5173`.

## 📡 API Overview

The backend exposes a RESTful API at `/api`. Key endpoints include:

- **Auth**: `/api/auth/login`, `/api/auth/validate`
- **Rooms**: `/api/rooms` (GET, POST, DELETE)
- **Availability**: `/api/availability`
- **Bookings**: `/api/bookings` (Create, Update, Withdraw)
- **Admin**:
    - Manage Users: `/api/admin/users`
    - Booking Approvals: `/api/admin/bookings/{id}/approve`
    - Maintenance: `/api/admin/maintenance`

## 📁 Project Structure

```
Vyas/
├── backend/            # Spring Boot Application
│   ├── src/main/java   # Source Code (Controllers, Services, Entities)
│   └── src/main/resources # Config and properties
└── frontend/           # React Application
    ├── src/pages       # Route components (Landing, Admin, Cart, etc.)
    ├── src/components  # Reusable UI components
    ├── src/context     # Global State (CartContext)
    └── src/services    # API integration

It's Vibe Coded :)

```

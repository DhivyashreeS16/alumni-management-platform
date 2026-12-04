# Digital Platform for Centralized Alumni Management (Alumni Nexus AI)

An AI-powered centralized platform connecting students, alumni, and administrators for mentorship, career development, networking, and institutional growth.

---

## 🏗️ Architecture & Tech Stack

### Frontend
- **Framework**: React.js 18 (via Vite)
- **UI & Styling**: Bootstrap 5 + Custom CSS
- **Router**: React Router DOM (v6)
- **Icons**: React Icons
- **Animations**: Framer Motion

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **API Style**: REST API
- **Database Driver**: MySQL2 (`mysql2/promise` with pool management)
- **Environment Management**: dotenv

---

## 📁 Directory Structure

```
Alumni-Nexus-AI/
│
├── frontend/
│   ├── src/
│   │   ├── components/    # Reusable UI components
│   │   ├── pages/         # Page components
│   │   ├── layouts/       # Structural layouts
│   │   ├── services/      # API services & HTTP clients
│   │   ├── assets/        # Images, logos, and static files
│   │   ├── data/          # Static data & mocks
│   │   ├── App.jsx        # Root application component
│   │   └── main.jsx       # Entry point
│   ├── package.json
│   └── vite.config.js
│
├── backend/
│   ├── config/            # DB & server configurations
│   ├── controllers/       # Route request handlers
│   ├── middleware/        # Express middleware (CORS, errors, etc.)
│   ├── models/            # Database models / query definitions
│   ├── routes/            # API endpoints definition
│   ├── services/          # Business logic services
│   ├── utils/             # Helper utilities
│   ├── server.js          # Main Express server entry point
│   ├── package.json
│   └── .env.example
│
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** (v16+ or v18+ recommended)
- **npm** or **yarn**
- **MySQL Server** (optional for health check, required for database operations)

---

### 1. Setting Up the Backend

1. Navigate to the `backend` directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create your `.env` file from `.env.example`:
   ```bash
   cp .env.example .env
   ```
4. Configure your MySQL credentials in `backend/.env`:
   ```env
   PORT=5000
   CORS_ORIGIN=http://localhost:5173
   DB_HOST=localhost
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=your_password_here
   DB_NAME=alumni_nexus_ai
   ```
5. Start the backend development server:
   ```bash
   npm run dev
   # OR for standard execution:
   npm start
   ```
   The backend API will run on **`http://localhost:5000`**.

---

### 2. Setting Up the Frontend

1. Open a new terminal and navigate to the `frontend` directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create your `.env` file from `.env.example`:
   ```bash
   cp .env.example .env
   ```
4. Start the Vite development server:
   ```bash
   npm run dev
   ```
   The frontend application will be accessible at **`http://localhost:5173`**.

---

## 🧪 Verification & Health Check

### Health Check Endpoint
To test if the backend server is running and configured correctly:

- **URL**: `GET http://localhost:5000/api/health`
- **Expected Response**:
  ```json
  {
    "status": "success",
    "message": "Alumni Nexus AI backend is running"
  }
  ```

---

## 📝 License
ISC License

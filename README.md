# Autodesk Vault - Secure 3D Model Viewer

A secure React + Node.js application for managing and viewing 3D models with **Role-Based Access Control (RBAC)** and **Autodesk Platform Services (APS) Viewer** integration.

The application allows administrators to upload, edit, and manage engineering models, while viewers can securely browse and inspect models based on their assigned permissions.

---

# Features

## Authentication & Security

- JWT Authentication
- Simulated OAuth token lifecycle
- Role-Based Access Control (Admin / Viewer)
- Protected routes
- Secure frontend architecture
- Persistent login session
- Automatic token expiration handling

---

## Admin Dashboard

Administrators can:

- Upload new 3D models
- Edit model information
- Delete models
- Search models
- Sort models
- Pagination
- Dashboard statistics
- Drag & Drop upload
- Confirmation before delete

Supported upload formats:

- OBJ
- STL
- DWG
- RVT
- F3D
- IFC
- ZIP

Uploaded files are stored on the local server and metadata is saved in MySQL.

---

## Viewer Dashboard

Viewers can:

- Browse all available models
- Search models
- Filter by category
- View model information
- Open interactive 3D viewer
- Orbit, Zoom and Pan supported

Viewer users cannot upload, edit or delete any data.

---

# 3D Viewer

The application automatically selects the appropriate rendering engine.

### Three.js

Used for:

- OBJ
- STL

Features:

- Orbit Controls
- Zoom
- Pan
- Responsive Viewer
- Real-time rendering

### Autodesk APS Viewer

Used for:

- DWG
- RVT
- F3D
- IFC
- ZIP (translated models)

The APS Viewer loads dynamically and automatically falls back to Three.js whenever APS is unavailable.

---

# Gallery

- Responsive card layout
- Real 3D thumbnails
- Search
- Category filtering
- Pagination
- Lazy loading
- Animated previews

---

# Theme Support

Version 5 introduces a complete light and dark theme system.

### Features

- Dark Mode
- Light Mode
- Navbar toggle switch
- Smooth theme transitions
- Theme stored in Local Storage
- CSS Variables architecture
- Autodesk Viewer remains dark for best compatibility

---

# Technology Stack

## Frontend

- React 18
- Vite
- React Router
- Three.js
- Autodesk APS Viewer SDK
- Context API
- CSS Variables
- Local Storage

---

## Backend

- Node.js
- Express.js
- MySQL
- JWT Authentication
- Multer
- MVC Architecture

---

# Project Structure

```
autodesk-vault/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── utils/
│   │   ├── styles/
│   │   ├── App.jsx
│   │   └── main.jsx
│   │
│   ├── package.json
│   └── vite.config.js
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── uploads/
│   ├── database/
│   ├── utils/
│   ├── app.js
│   ├── server.js
│   └── .env
│
└── README.md
```

---

# Backend Features

- MVC Architecture
- REST API
- JWT Middleware
- Role Authorization
- Multer File Upload
- APS Translation Pipeline
- MySQL Connection Pool
- Environment Variables
- Error Handling

---

# Frontend Features

- Protected Routes
- Context API Authentication
- Theme Context
- Reusable Components
- Responsive Layout
- Pagination
- Search
- Category Filters
- Interactive 3D Viewer
- Error Boundaries

---

# Installation

## Clone Repository

```bash
git clone https://github.com/your-username/autodesk-vault.git

cd autodesk-vault
```

---

## Backend Setup

Install dependencies.

```bash
cd backend

npm install
```

Create the database.

```bash
mysql -u root -p < database/schema.sql
```

Seed sample data.

```bash
node database/seed.js
```

Create a `.env` file.

```env
PORT=5000

DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=autodesk_vault

JWT_SECRET=your_secret_key

APS_CLIENT_ID=your_client_id
APS_CLIENT_SECRET=your_client_secret
```

Start the backend.

```bash
npm run dev
```

Backend runs on:

```
http://localhost:5000
```

---

## Frontend Setup

Open another terminal.

```bash
cd frontend

npm install

npm run dev
```

Frontend runs on:

```
http://localhost:5173
```

---

# Default Login

## Administrator

```
Username: admin

Password: admin123
```

---

## Viewer

```
Username: viewer

Password: viewer123
```

---

# Application Workflow

```
User Login
      │
      ▼
JWT Authentication
      │
      ▼
Role Verification
      │
      ├───────────────┐
      ▼               ▼
   Admin          Viewer
      │               │
Upload/Edit       Browse Models
Delete            Search
Manage            View 3D
      │               │
      └──────► 3D Viewer ◄──────┘
                 │
     ┌───────────┴────────────┐
     ▼                        ▼
Three.js                 Autodesk APS
OBJ / STL              DWG / RVT / IFC
```

---

# Security Features

- JWT Authentication
- Protected API Routes
- Role-Based Authorization
- Secure File Upload Validation
- Environment Variables
- Local Token Storage
- Token Expiration Handling
- Protected Admin Operations

---

# Future Enhancements

- Refresh Tokens
- User Registration
- Password Reset
- File Versioning
- Activity Logs
- Model Comments
- Favorites
- Cloud Storage (AWS S3 / Azure Blob)
- Docker Support
- CI/CD Pipeline
- Unit Testing
- Model Sharing
- APS Model Translation Queue
- Real-Time Notifications

---

# Screenshots

Add screenshots here after deployment.

Example:

```
screenshots/

login.png
admin-dashboard.png
gallery.png
viewer.png
dark-theme.png
light-theme.png
```

---

# License

This project is intended for educational, demonstration, and portfolio purposes.

---

# Author

**Ravinder Nath**

- GitHub:
- LinkedIn: www.linkedin.com/in/ravinder-nath-6828a856

If you found this project useful, please consider giving it a ⭐ on GitHub.

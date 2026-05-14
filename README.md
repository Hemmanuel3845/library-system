# 📚 School Library Management API

A RESTful API for managing a school library system — books, authors, students, attendants, and borrowing/returning operations.

---

## Tech Stack

- **Node.js** + **Express.js** — Server & routing
- **MongoDB** + **Mongoose** — Database & ODM
- **JWT** — Authentication (bonus)
- **express-validator** — Input validation (bonus)

---

## Setup Instructions

### Prerequisites

- Node.js v18+
- MongoDB running locally (or a MongoDB Atlas URI)

### 1. Clone the repository

```bash
git clone https://github.com/your-username/library-system.git
cd library-system
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

```bash
cp .env.example .env
```

Edit `.env`:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/school_library
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRES_IN=7d
```

### 4. Start the server

```bash
# Development (with auto-reload)
npm run dev

# Production
npm start
```

Server runs at: `http://localhost:5000`

---

## Project Structure

```
library-system/
├── config/
│   └── db.js                  # MongoDB connection
├── models/
│   ├── Author.js
│   ├── Book.js
│   ├── Student.js
│   └── LibraryAttendant.js
├── controllers/
│   ├── authorController.js
│   ├── bookController.js
│   ├── studentController.js
│   └── attendantController.js
├── routes/
│   ├── authorRoutes.js
│   ├── bookRoutes.js
│   ├── studentRoutes.js
│   └── attendantRoutes.js
├── middleware/
│   ├── auth.js                # JWT protect middleware
│   └── validators.js          # express-validator rules
├── server.js
├── .env.example
└── README.md
```

---

## API Documentation

All responses follow this structure:

```json
{
  "success": true | false,
  "data": { ... },
  "message": "..."
}
```

---

### 👤 Authors

#### `POST /api/authors` — Create Author

**Body:**
```json
{
  "name": "Chinua Achebe",
  "bio": "Nigerian novelist and poet."
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "_id": "664abc...",
    "name": "Chinua Achebe",
    "bio": "Nigerian novelist and poet.",
    "createdAt": "2026-04-01T..."
  }
}
```

---

#### `GET /api/authors` — Get All Authors

**Response (200):**
```json
{
  "success": true,
  "count": 2,
  "data": [...]
}
```

---

#### `GET /api/authors/:id` — Get Author by ID

#### `PUT /api/authors/:id` — Update Author

**Body:** Same fields as create (all optional)

#### `DELETE /api/authors/:id` — Delete Author

---

### 📖 Books

#### `POST /api/books` — Create Book

**Body:**
```json
{
  "title": "Things Fall Apart",
  "isbn": "978-0-385-47454-2",
  "authors": ["664abc123...", "664abc456..."]
}
```

---

#### `GET /api/books` — Get All Books

**Query Parameters:**

| Param    | Type   | Description                          |
|----------|--------|--------------------------------------|
| `page`   | number | Page number (default: 1)             |
| `limit`  | number | Results per page (default: 10)       |
| `search` | string | Search by book title                 |
| `status` | string | Filter by `IN` or `OUT`              |
| `overdue`| boolean| `true` to get only overdue books     |

**Example:** `GET /api/books?page=1&limit=5&search=things&status=IN`

---

#### `GET /api/books/:id` — Get Book by ID

If the book is `OUT`, the response includes borrow details:

```json
{
  "success": true,
  "data": { ... },
  "borrowDetails": {
    "student": { "name": "...", "email": "...", "studentId": "..." },
    "issuedBy": { "name": "...", "staffId": "..." },
    "returnDate": "2026-05-01T...",
    "isOverdue": false
  }
}
```

---

#### `PUT /api/books/:id` — Update Book
#### `DELETE /api/books/:id` — Delete Book

> Cannot delete a book that is currently borrowed (`status: OUT`).

---

#### `POST /api/books/:id/borrow` — Borrow a Book

**Body:**
```json
{
  "studentId": "664abc...",
  "attendantId": "664xyz...",
  "returnDate": "2026-05-01"
}
```

**Rules:**
- Book must have `status: IN`
- `returnDate` must be in the future
- Student and attendant must exist

**Response (200):**
```json
{
  "success": true,
  "message": "Book successfully borrowed by John Doe",
  "data": { ... },
  "borrowDetails": {
    "student": { ... },
    "issuedBy": { ... },
    "returnDate": "2026-05-01T..."
  }
}
```

---

#### `POST /api/books/:id/return` — Return a Book

No body required.

**Rules:**
- Book must have `status: OUT`

**Response (200):**
```json
{
  "success": true,
  "message": "Book successfully returned",
  "wasOverdue": false,
  "returnedBy": { "name": "...", "studentId": "..." },
  "data": { ... }
}
```

---

#### `GET /api/books/overdue` — Get Overdue Books

Returns all books past their return date.

```json
{
  "success": true,
  "count": 1,
  "data": [
    {
      "title": "...",
      "daysOverdue": 5,
      "borrowedBy": { ... },
      ...
    }
  ]
}
```

---

### 🎓 Students

#### `POST /api/students` — Create Student

**Body:**
```json
{
  "name": "Amara Osei",
  "email": "amara@school.edu",
  "studentId": "STU-001"
}
```

#### `GET /api/students` — Get All Students

#### `GET /api/students/:id` — Get Student by ID

Also returns books currently borrowed by the student.

---

### 🏫 Library Attendants

#### `POST /api/attendants` — Create Attendant

**Body:**
```json
{
  "name": "Mr. Kofi",
  "staffId": "STAFF-001",
  "email": "kofi@school.edu",
  "password": "securepass123"
}
```

> If `password` is provided, a JWT token is returned.

#### `GET /api/attendants` — Get All Attendants

#### `POST /api/attendants/login` — Login (JWT Auth)

**Body:**
```json
{
  "email": "kofi@school.edu",
  "password": "securepass123"
}
```

**Response:**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI...",
  "data": { ... }
}
```

#### `GET /api/attendants/me` — Get My Profile (Protected)

**Headers:**
```
Authorization: Bearer <token>
```

---

## Bonus Features Implemented

| Feature                    | Status |
|----------------------------|--------|
| Pagination on GET /books   | ✅     |
| Search by title            | ✅     |
| Prevent duplicate ISBN     | ✅     |
| Input validation middleware| ✅     |
| Overdue check              | ✅     |
| JWT Authentication         | ✅     |

---

## Error Responses

| Code | Meaning                          |
|------|----------------------------------|
| 400  | Bad request / validation error   |
| 401  | Unauthorized (invalid/no token)  |
| 404  | Resource not found               |
| 409  | Conflict (duplicate value)       |
| 500  | Internal server error            |

---

## Postman Collection

Import the following endpoints into Postman:

- Base URL: `http://localhost:5000/api`
- Set `Authorization: Bearer <token>` for protected routes

---

*Built with ❤️ for the School Library System assignment.*

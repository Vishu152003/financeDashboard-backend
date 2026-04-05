# Finance Backend API

A backend REST API for a finance dashboard system with role-based access control, financial record management, and summary analytics.

Built with Node.js, Express.js, and MongoDB.

---

## Setup

Clone the repo and install dependencies:

```bash
git clone "https://github.com/Vishu152003/financeDashboard-backend"
cd financeDashboard-backend
npm install
```

Create a `.env` file in the root of the project:

```env
MONGO_URI=mongodb://localhost:27017/finance-dashboard
JWT_SECRET=your_jwt_secret_here
JWT_EXPIRES_IN=7d
PORT=3000
```

Start the server:

```bash
node server.js
```

Server runs at `http://localhost:3000`

---

## Roles

| Role | What they can do |
|---|---|
| viewer | Read financial records only |
| analyst | Read records + access dashboard summary and trends |
| admin | Full access — manage records and users |

All users register as `viewer` by default. To create the first admin, register normally then update the role manually in MongoDB. After that, admin can promote users via the API.

---

## API Reference

All protected routes require this header:

```
Authorization: Bearer <your_jwt_token>
```

---

### POST /api/auth/register

Register a new user. Role is always set to `viewer`.

**Access:** Public

**Request:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "123456"
}
```

**Response 201:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "664f1b2c9e1a2b3c4d5e6f7a",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "viewer"
  }
}
```

**Response 409 — email already in use:**
```json
{ "message": "Email already in use" }
```

**Response 422 — validation error:**
```json
{
  "errors": [
    { "msg": "Valid email is required", "path": "email" }
  ]
}
```

---

### POST /api/auth/login

Login and receive a JWT token.

**Access:** Public

**Request:**
```json
{
  "email": "john@example.com",
  "password": "123456"
}
```

**Response 200:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "664f1b2c9e1a2b3c4d5e6f7a",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "admin"
  }
}
```

**Response 401 — wrong credentials:**
```json
{ "message": "Invalid credentials" }
```

**Response 403 — account inactive:**
```json
{ "message": "Account is inactive" }
```

---

### GET /api/auth/me

Get the currently logged-in user.

**Access:** viewer, analyst, admin

**Response 200:**
```json
{
  "id": "664f1b2c9e1a2b3c4d5e6f7a",
  "name": "John Doe",
  "email": "john@example.com",
  "role": "viewer",
  "isActive": true
}
```

**Response 401 — no token:**
```json
{ "message": "No tokens provided" }
```

---

### GET /api/users

Get all users in the system.

**Access:** admin only

**Response 200:**
```json
[
  {
    "_id": "664f1b2c9e1a2b3c4d5e6f7a",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "viewer",
    "isActive": true,
    "createdAt": "2024-01-01T00:00:00.000Z"
  },
  {
    "_id": "664f1b2c9e1a2b3c4d5e6f7b",
    "name": "Jane Smith",
    "email": "jane@example.com",
    "role": "analyst",
    "isActive": true,
    "createdAt": "2024-01-02T00:00:00.000Z"
  }
]
```

**Response 403 — not admin:**
```json
{ "message": "Access denied.Required role : admin" }
```

---

### PATCH /api/users/:id/role

Change a user's role. Get the user `_id` from `GET /api/users`.

**Access:** admin only

**Request:**
```json
{
  "role": "analyst"
}
```

Allowed values: `viewer`, `analyst`, `admin`

**Response 200:**
```json
{
  "_id": "664f1b2c9e1a2b3c4d5e6f7a",
  "name": "John Doe",
  "email": "john@example.com",
  "role": "analyst",
  "isActive": true
}
```

**Response 400 — invalid role:**
```json
{ "message": "Invalid role" }
```

**Response 404 — user not found:**
```json
{ "message": "User not found" }
```

---

### PATCH /api/users/:id/status

Toggle a user's active or inactive status.

**Access:** admin only

**Response 200:**
```json
{
  "id": "664f1b2c9e1a2b3c4d5e6f7a",
  "isActive": false
}
```

**Response 400 — trying to deactivate own account:**
```json
{ "message": "You cannot deactivate your own account" }
```

---

### GET /api/records

Get all financial records. Supports filtering and pagination.

**Access:** viewer, analyst, admin

**Query params (all optional):**

```
?type=income
?type=expense
?category=Salary
?startDate=2024-01-01
?endDate=2024-12-31
?page=1
?limit=20
?amount=5000
```
### Filtering Support
- type → income / expense
- category → partial - - - match (case-insensitive)
- amount → exact match
- startDate & endDate → date range filtering
- page & limit → pagination


**Response 200:**
```json
{
  "total": 12,
  "page": 1,
  "limit": 20,
  "records": [
    {
      "_id": "664f1b2c9e1a2b3c4d5e6f7c",
      "amount": 50000,
      "type": "income",
      "category": "Salary",
      "date": "2024-01-01T00:00:00.000Z",
      "notes": "January salary",
      "isDeleted": false,
      "createdBy": {
        "_id": "664f1b2c9e1a2b3c4d5e6f7a",
        "name": "John Doe",
        "email": "john@example.com"
      },
      "createdAt": "2024-01-01T10:00:00.000Z"
    }
  ]
}
```

---

### POST /api/records

Create a new financial record.

**Access:** admin only

**Request:**
```json
{
  "amount": 50000,
  "type": "income",
  "category": "Salary",
  "date": "2024-01-01",
  "notes": "January salary"
}
```

**Response 201:**
```json
{
  "_id": "664f1b2c9e1a2b3c4d5e6f7c",
  "amount": 50000,
  "type": "income",
  "category": "Salary",
  "date": "2024-01-01T00:00:00.000Z",
  "notes": "January salary",
  "isDeleted": false,
  "createdBy": "664f1b2c9e1a2b3c4d5e6f7a",
  "createdAt": "2024-01-01T10:00:00.000Z"
}
```

**Response 422 — validation error:**
```json
{
  "errors": [
    { "msg": "Amount must be a number", "path": "amount" },
    { "msg": "Type must be income or expense", "path": "type" }
  ]
}
```

---

### PATCH /api/records/:id

Update an existing record. All fields are optional — only send what you want to change.

**Access:** admin only

**Request:**
```json
{
  "amount": 55000,
  "notes": "Updated salary"
}
```

**Response 200:**
```json
{
  "_id": "664f1b2c9e1a2b3c4d5e6f7c",
  "amount": 55000,
  "type": "income",
  "category": "Salary",
  "date": "2024-01-01T00:00:00.000Z",
  "notes": "Updated salary",
  "isDeleted": false
}
```

**Response 404:**
```json
{ "message": "Record not found" }
```

---

### DELETE /api/records/:id

Soft delete a record. Sets `isDeleted: true` — data is not permanently removed.

**Access:** admin only

**Response 200:**
```json
{
  "message": "Record deleted",
  "id": "664f1b2c9e1a2b3c4d5e6f7c"
}
```

**Response 404:**
```json
{ "message": "Record not found" }
```

---

### GET /api/dashboard/summary

Returns total income, expenses, net balance, category breakdown, and recent activity.

Admin sees all records globally. Analyst sees only records they created.

**Access:** analyst, admin

**Response 200:**
```json
{
  "scope": "global",
  "totalIncome": 120000,
  "totalExpense": 45000,
  "netBalance": 75000,
  "categoryBreakdown": [
    { "type": "income", "category": "Salary", "total": 100000, "count": 2 },
    { "type": "income", "category": "Freelance", "total": 20000, "count": 1 },
    { "type": "expense", "category": "Rent", "total": 30000, "count": 2 },
    { "type": "expense", "category": "Food", "total": 15000, "count": 3 }
  ],
  "recentActivity": [
    {
      "_id": "664f1b2c9e1a2b3c4d5e6f7c",
      "amount": 50000,
      "type": "income",
      "category": "Salary",
      "date": "2024-03-01T00:00:00.000Z",
      "notes": "March salary"
    }
  ]
}
```

**Response 403 — viewer trying to access:**
```json
{ "message": "Access denied.Required role : analyst or admin" }
```

---

### GET /api/dashboard/trends

Returns monthly income and expense totals for a given year.

**Access:** analyst, admin

**Query param:**
```
?year=2024    (defaults to current year if not provided)
```

**Response 200:**
```json
{
  "year": 2024,
  "scope": "global",
  "monthly": [
    { "month": 1, "income": 50000, "expense": 15000 },
    { "month": 2, "income": 50000, "expense": 8000 },
    { "month": 3, "income": 70000, "expense": 22000 },
    { "month": 4, "income": 0, "expense": 0 },
    { "month": 5, "income": 0, "expense": 0 },
    { "month": 6, "income": 0, "expense": 0 },
    { "month": 7, "income": 0, "expense": 0 },
    { "month": 8, "income": 0, "expense": 0 },
    { "month": 9, "income": 0, "expense": 0 },
    { "month": 10, "income": 0, "expense": 0 },
    { "month": 11, "income": 0, "expense": 0 },
    { "month": 12, "income": 0, "expense": 0 }
  ]
}
```

**Response 400 — invalid year:**
```json
{ "message": "Invalid year. Must be a number between 2000 and 2100" }
```

---

## Assumptions

- Financial records are global company data, not per-user. The admin manages all records for the whole system.
- Analysts see only records they personally created in the dashboard. This felt like the most sensible interpretation of role-scoped analytics.
- The first admin must be set manually in MongoDB since there is no seed script. After that, role management goes through the API.
- Soft delete is used for records so historical data is always preserved.
- Registration always assigns `viewer` role. Letting users self-assign admin on signup would be a security issue.
- Notes field is optional on records but stored as an empty string by default if not provided.

---

## Tradeoffs

- No rate limiting — would add `express-rate-limit` in production
- No tests written — would use Jest and Supertest for route-level integration tests
- Single JWT token only — would add refresh token rotation in a production setup
- No seed script — first admin requires a one-time manual DB update

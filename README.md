# EventHive – Event Management API

A secure and scalable RESTful Event Management API built with **Node.js, Express.js, TypeScript, and PostgreSQL**.

EventHive allows users to discover events, manage event information, book tickets, and manage their bookings through a role-based authentication system. The application follows a modular and layered architecture to maintain clean, organized, and maintainable code.

<p align="center">
  <strong>Live API:</strong>
  <a href="https://eventhive-api-tfyp.onrender.com/">EventHive Live Server</a>
</p>

---

## 📑 Table of Contents

- [Project Overview](#project-overview)
- [Features](#features)
- [Technology Stack](#technology-stack)
- [User Roles and Permissions](#user-roles-and-permissions)
- [Project Architecture](#project-architecture)
- [Database Schema](#database-schema)
- [Installation and Setup](#installation-and-setup)
- [Environment Variables](#environment-variables)
- [API Documentation](#api-documentation)
  - [Authentication APIs](#1-authentication-apis)
  - [Event APIs](#2-event-apis)
  - [Booking APIs](#3-booking-apis)
- [Authentication](#authentication)
- [Business Rules](#business-rules)
- [Response Format](#response-format)
- [HTTP Status Codes](#http-status-codes)
- [Security](#security)
- [Live Deployment](#live-deployment)
- [Author](#author)

---

## 📌 Project Overview

EventHive is an event management backend system designed to handle event creation, event discovery, ticket reservations, and booking management.

The system provides two user roles:

- **Attendee:** Can browse events, book tickets, view personal bookings, and cancel bookings.
- **Organizer:** Can create, manage, and delete their own events, as well as perform attendee activities.

The application uses **PostgreSQL** for relational data management, **JWT** for authentication, **bcrypt** for password hashing, and database transactions to maintain booking consistency.

## ✨ Features

### Authentication and Authorization

- User registration and login.
- Secure password hashing using bcrypt.
- JWT-based authentication.
- Role-based access control.
- Support for Attendee and Organizer roles.
- Protected routes with authentication middleware.

### Event Management

- Create new events.
- Retrieve all available events.
- Search events by title and description.
- Retrieve individual event details.
- Update owned events.
- Delete events based on booking restrictions.
- Automatic seat availability initialization.

### Booking Management

- Book tickets for available events.
- Validate event availability and ticket quantities.
- Calculate booking prices automatically.
- View personal booking history.
- Cancel confirmed bookings.
- Restore available seats after cancellation.
- Prevent duplicate cancellation.

### Database and Error Handling

- PostgreSQL relational database.
- Parameterized SQL queries.
- Database transactions for booking operations.
- Foreign key and CHECK constraints.
- Automatic timestamp updates.
- Centralized error handling.
- Zod-based request validation.

---

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express.js 5 | Backend framework |
| TypeScript | Type safety |
| PostgreSQL | Relational database |
| node-postgres (pg) | PostgreSQL connection and queries |
| JSON Web Token | Authentication |
| bcrypt | Password hashing |
| Zod | Data validation |
| dotenv | Environment configuration |
| tsx | TypeScript development execution |

---

## 👥 User Roles and Permissions

EventHive supports two user roles.

| Feature | Attendee | Organizer |
|---|:---:|:---:|
| Register and Login | Yes | Yes |
| Browse Events | Yes | Yes |
| Search Events | Yes | Yes |
| View Event Details | Yes | Yes |
| Create Events | No | Yes |
| Update Own Events | No | Yes |
| Delete Own Events | No | Yes |
| Book Tickets | Yes | Yes |
| Book Own Events | N/A | No |
| View Own Bookings | Yes | Yes |
| Cancel Own Bookings | Yes | Yes |

### Authorization Rules

- Only Organizers can create events.
- Organizers can update and delete only their own events.
- Organizers cannot book their own events.
- Both Attendees and Organizers can book other organizers' events.
- Users can view and cancel only their own bookings.

---

## 🏗️ Project Architecture

The project follows a **Modular and Layered Architecture**:

**Route → Controller → Service → Repository → Database**

### Folder Structure

```text
B8A2-EventHive-Assignment2/
│
├── src/
│   ├── config/
│   │   └── index.ts
│   │
│   ├── db/
│   │   └── index.ts
│   │
│   ├── middleware/
│   │   ├── auth.ts
│   │   ├── globalErrorHandler.ts
│   │   └── index.d.ts
│   │
│   ├── modules/
│   │   ├── auth/
│   │   │   ├── controllers/
│   │   │   │   └── auth.controller.ts
│   │   │   ├── repositories/
│   │   │   │   └── auth.repository.ts
│   │   │   ├── routes/
│   │   │   │   └── auth.route.ts
│   │   │   └── services/
│   │   │       └── auth.service.ts
│   │   │
│   │   ├── event/
│   │   │   ├── controllers/
│   │   │   ├── repositories/
│   │   │   ├── routes/
│   │   │   └── services/
│   │   │
│   │   └── booking/
│   │       ├── controllers/
│   │       ├── repositories/
│   │       ├── routes/
│   │       └── services/
│   │
│   ├── types/
│   │   └── index.ts
│   │
│   ├── utils/
│   │   ├── appError.ts
│   │   └── sendResponse.ts
│   │
│   ├── app.ts
│   └── server.ts
│
├── .env
├── .gitignore
├── package.json
├── package-lock.json
├── tsconfig.json
└── README.md
```

### Architecture Responsibilities

| Layer | Responsibility |
|---|---|
| Routes | Define API endpoints and middleware |
| Controllers | Handle HTTP requests and responses |
| Services | Implement business logic and validation |
| Repositories | Execute database operations |
| Middleware | Authentication and error handling |
| Database | PostgreSQL connection and initialization |
| Utils | Shared utilities and custom errors |

---

## 🗄️ Database Schema

The application uses three relational database tables.

### 1. Users Table

Stores user account information.

| Column | Description |
|---|---|
| id | Primary key |
| name | User's name |
| email | Unique email address |
| password | Hashed password |
| role | attendee or organizer |
| created_at | Account creation timestamp |
| updated_at | Last update timestamp |

### 2. Events Table

Stores event information.

| Column | Description |
|---|---|
| id | Primary key |
| title | Event title |
| description | Event description |
| category | Event category |
| date | Event date and time |
| location | Event location |
| total_seats | Total available capacity |
| available_seats | Remaining seats |
| price | Price per ticket |
| organizer_id | Foreign key referencing users |
| created_at | Creation timestamp |
| updated_at | Last update timestamp |

### 3. Bookings Table

Stores ticket booking information.

| Column | Description |
|---|---|
| id | Primary key |
| event_id | Foreign key referencing events |
| attendee_id | Foreign key referencing users |
| tickets_booked | Number of tickets |
| total_price | Total booking price |
| status | confirmed or cancelled |
| created_at | Booking timestamp |
| updated_at | Last update timestamp |

### Database Relationships

- One User can organize multiple Events.
- One Event belongs to one Organizer.
- One User can create multiple Bookings.
- One Event can have multiple Bookings.
- Each Booking belongs to one Event and one User.

### Database Constraints

- User email must be unique.
- User role must be either `attendee` or `organizer`.
- Event total seats must be greater than zero.
- Available seats cannot be negative or exceed total seats.
- Event price cannot be negative.
- Booking ticket quantity must be greater than zero.
- Booking status must be `confirmed` or `cancelled`.
- Foreign key constraints maintain relational integrity.
- Database triggers automatically update `updated_at` timestamps.

**Note:** Database tables and related constraints are initialized automatically when the application starts.

---

## 🚀 Installation and Setup

### Prerequisites

Make sure you have installed:

- Node.js (22.x or 24.x LTS)
- npm
- PostgreSQL database
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/sharminakter0/B8A2-EventHive-Assignment2.git
```

### 2. Navigate to the Project Directory

```bash
cd B8A2-EventHive-Assignment2
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file in the root directory.

```env
PORT=5000
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=7d
```

### 5. Start the Development Server

```bash
npm run dev
```

The development server will run at:

```text
http://localhost:5000
```

### 6. Build the Project

```bash
npm run build
```

### 7. Start the Production Server

```bash
npm start
```

---

## ⚙️ Environment Variables

| Variable | Description |
|---|---|
| PORT | Application server port |
| DATABASE_URL | PostgreSQL connection string |
| JWT_SECRET | Secret key used to sign JWT tokens |
| JWT_EXPIRES_IN | JWT expiration duration |

**Important:** Never commit your actual `.env` file or expose database credentials and JWT secrets in a public repository.

---

## 📚 API Documentation

### Live API Information

**Live Server:**

https://eventhive-api-tfyp.onrender.com/

**Base URL:**

```text
https://eventhive-api-tfyp.onrender.com/api/v1
```

**Local Base URL:**

```text
http://localhost:5000/api/v1
```

### 1. Authentication APIs

#### Register User

**POST** `/auth/signup`

**Access:** Public

**Request Body:**

```json
{
  "name": "Sharmin",
  "email": "sharmin@example.com",
  "password": "123456",
  "role": "attendee"
}
```

**Rules:**

- Role is optional.
- Default role is `attendee`.
- Allowed roles: `attendee`, `organizer`.
- Password is stored as a bcrypt hash.
- Password is never included in the signup response.

**Success Response:** `201 Created`

#### Login User

**POST** `/auth/login`

**Access:** Public

**Request Body:**

```json
{
  "email": "sharmin@example.com",
  "password": "123456"
}
```

**Success Response:** `200 OK`

**Returns:**

- JWT authentication token.
- User information without the password.

---

### 2. Event APIs

#### Create Event

**POST** `/events`

**Access:** Organizer only

**Request Body:**

```json
{
  "title": "Node.js Backend Workshop",
  "description": "Learn Node.js, Express and PostgreSQL",
  "category": "Technology",
  "date": "2026-12-20T10:00:00.000Z",
  "location": "Barishal, Bangladesh",
  "total_seats": 50,
  "price": 500
}
```

**Rules:**

- Organizer ID is taken from the authenticated user.
- Available seats are initialized equal to total seats.

**Success Response:** `201 Created`

#### Get All Events

**GET** `/events`

**Access:** Public

Returns all events sorted by newest first.

**Optional Search:**

```text
GET /events?search=Node.js
```

**Search Behavior:**

- Searches event titles and descriptions.
- Uses case-insensitive partial matching.

**Success Response:** `200 OK`

#### Get Single Event

**GET** `/events/:id`

**Access:** Public

**Example:**

```text
GET /events/3
```

Returns event details with nested organizer information:

```json
{
  "organizer": {
    "id": 4,
    "name": "Event Organizer",
    "email": "organizer@example.com"
  }
}
```

**Success Response:** `200 OK`

#### Update Event

**PATCH** `/events/:id`

**Access:** Event owner (Organizer)

**Example Request Body:**

```json
{
  "title": "Updated Node.js Workshop",
  "total_seats": 60,
  "price": 600
}
```

**Rules:**

- Only the event owner can update the event.
- At least one valid field is required.
- Total seats cannot be reduced below the number of confirmed tickets.
- Available seats are recalculated when total seats change.
- Price changes apply to future bookings; existing booking totals remain unchanged.

**Success Response:** `200 OK`

#### Delete Event

**DELETE** `/events/:id`

**Access:** Event owner (Organizer)

**Rules:**

- Only the event owner can delete an event.
- Events with confirmed bookings cannot be deleted.
- Cancelled bookings are deleted through the event foreign key cascade.

**Success Response:** `200 OK`

---

### 3. Booking APIs

#### Create Booking

**POST** `/bookings`

**Access:** Authenticated Attendee or Organizer

**Request Body:**

```json
{
  "event_id": 3,
  "tickets_booked": 2
}
```

**Rules:**

- Event must exist.
- Event must not be in the past.
- Organizers cannot book their own events.
- Requested tickets cannot exceed available seats.
- Total price is calculated automatically.
- Available seats are decreased after successful booking.
- Booking status is initially `confirmed`.

**Success Response:** `201 Created`

#### Get My Bookings

**GET** `/bookings`

**Access:** Authenticated users

Returns only the authenticated user's bookings.

Each booking includes related event information:

```json
{
  "event": {
    "id": 3,
    "title": "Node.js Backend Workshop",
    "date": "2026-12-20T10:00:00.000Z",
    "location": "Barishal, Bangladesh"
  }
}
```

**Success Response:** `200 OK`

#### Cancel Booking

**PATCH** `/bookings/:id/cancel`

**Access:** Booking owner

**Example:**

```text
PATCH /bookings/4/cancel
```

**Rules:**

- Only the booking owner can cancel a booking.
- Booking must exist.
- Already cancelled bookings cannot be cancelled again.
- Past events cannot be cancelled.
- Booking status changes to `cancelled`.
- Previously reserved seats are restored to the event.

**Success Response:** `200 OK`

---

## 🔐 Authentication

Protected API endpoints require a valid JWT token.

Include the token in the request Authorization header:

```text
Authorization: Bearer <JWT_TOKEN>
```

The API also supports a direct token in the Authorization header.

The JWT payload contains:

```json
{
  "id": 5,
  "role": "attendee"
}
```

### Authentication Behavior

- Missing token: `401 Unauthorized`
- Invalid token: `401 Unauthorized`
- Expired token: `401 Unauthorized`
- Valid token without required role: `403 Forbidden`

---

## 📋 Business Rules

The application enforces the following important business rules:

1. Only authenticated users can book tickets.
2. Organizers cannot book their own events.
3. Event ownership is verified before updating or deleting events.
4. Booking quantities must be positive integers.
5. Available seats cannot become negative.
6. Booking total price is calculated using the event ticket price.
7. Booking creation uses database transactions to maintain seat consistency.
8. Cancellation restores the previously booked seats.
9. Events with confirmed bookings cannot be deleted.
10. Events with only cancelled bookings can be deleted.
11. Total event seats cannot be reduced below the number of confirmed tickets.
12. Users can access only their own booking records.

---

## 📦 Response Format

### Successful Response

```json
{
  "success": true,
  "message": "Operation successful",
  "data": {}
}
```

### Error Response

```json
{
  "success": false,
  "message": "Validation Error",
  "errors": [
    {
      "field": "tickets_booked",
      "message": "Must be at least 1"
    }
  ]
}
```

---

## 🚦 HTTP Status Codes

| Status Code | Description |
|---|---|
| 200 | Request successful |
| 201 | Resource created successfully |
| 400 | Validation or business rule error |
| 401 | Authentication required or invalid |
| 403 | Permission denied |
| 404 | Resource not found |
| 409 | Duplicate resource or conflicting operation |
| 500 | Internal server error |

---

## 🛡️ Security

EventHive follows security best practices:

- Passwords are hashed using bcrypt with a secure salt factor.
- JWT tokens are used for authentication.
- Role-based authorization protects restricted resources.
- SQL queries use parameterized statements to prevent SQL injection.
- Database constraints protect data integrity.
- Transactions ensure consistency during booking and cancellation.
- Environment variables protect sensitive configuration.
- Centralized error handling provides consistent API responses.

---

## 🌐 Live Deployment

The application is deployed using **Render**.

**Live API URL:**

https://eventhive-api-tfyp.onrender.com/

**Health Check:**

```text
GET https://eventhive-api-tfyp.onrender.com/
```

**Events Endpoint:**

```text
GET https://eventhive-api-tfyp.onrender.com/api/v1/events
```

---

## 👩‍💻 Author

**Sharmin Akter**

BSc in Computer Science and Engineering  
University of Global Village,Barisal

**GitHub:** https://github.com/sharminakter0

---

<p align="center">
  <strong>EventHive – Making Event Management Simple and Organized.</strong>
</p>
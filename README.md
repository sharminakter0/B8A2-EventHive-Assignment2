
# EventHive – Event Management API

EventHive is a RESTful Event Management API built with Node.js, Express.js, TypeScript, and PostgreSQL. It provides secure authentication, role-based authorization, event management, ticket booking, and booking cancellation.

## Features

- User registration and login
- JWT-based authentication
- Role-based authorization (Attendee and Organizer)
- Create, read, update, and delete events
- Search events by title and description
- Book event tickets with seat availability validation
- View personal bookings
- Cancel confirmed bookings
- Automatic seat restoration after cancellation
- PostgreSQL transactions for booking operations
- Centralized error handling
- Password hashing using bcrypt

## Technology Stack

- Node.js
- Express.js 5
- TypeScript
- PostgreSQL
- node-postgres (pg)
- JSON Web Token (JWT)
- bcrypt
- Zod
- dotenv

## Project Structure

```text
src/
├── config/
├── db/
├── middleware/
├── modules/
│   ├── auth/
│   │   ├── controllers/
│   │   ├── repositories/
│   │   ├── routes/
│   │   └── services/
│   ├── event/
│   │   ├── controllers/
│   │   ├── repositories/
│   │   ├── routes/
│   │   └── services/
│   └── booking/
│       ├── controllers/
│       ├── repositories/
│       ├── routes/
│       └── services/
├── types/
├── utils/
├── app.ts
└── server.ts
```

## Installation & Setup

### 1. Clone the repository

```bash
git clone <your-github-repository-url>
```

### 2. Navigate to the project directory

```bash
cd B8A2-EventHive-Assignment2
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env` file in the root directory.

```env
PORT=5000
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=7d
```

### 5. Run the development server

```bash
npm run dev
```

The server will start at:

```text
http://localhost:5000
```

The database tables are initialized automatically when the server starts.

### 6. Build the project

```bash
npm run build
```

### 7. Run the production build

```bash
npm start
```

## API Base URL

```text
http://localhost:5000/api/v1
```

## API Endpoints

### Authentication

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/auth/signup` | Public | Register a new user |
| POST | `/auth/login` | Public | Login user |

### Events

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/events` | Organizer | Create an event |
| GET | `/events` | Public | Get all events |
| GET | `/events/:id` | Public | Get single event |
| PATCH | `/events/:id` | Organizer | Update own event |
| DELETE | `/events/:id` | Organizer | Delete own event |

### Bookings

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/bookings` | Authenticated | Book event tickets |
| GET | `/bookings` | Authenticated | Get own bookings |
| PATCH | `/bookings/:id/cancel` | Booking Owner | Cancel a booking |

## Authentication

Protected endpoints require a JWT token in the Authorization header.

```text
Authorization: Bearer <your_jwt_token>
```

Supported roles:

- `attendee`
- `organizer`

## Example Signup Request

**POST** `/api/v1/auth/signup`

```json
{
  "name": "Sharmin",
  "email": "sharmin@example.com",
  "password": "123456",
  "role": "attendee"
}
```

## Example Login Request

**POST** `/api/v1/auth/login`

```json
{
  "email": "sharmin@example.com",
  "password": "123456"
}
```

## Example Create Event Request

**POST** `/api/v1/events`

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

## Example Booking Request

**POST** `/api/v1/bookings`

```json
{
  "event_id": 3,
  "tickets_booked": 2
}
```

## Database Tables

### Users
- id
- name
- email
- password
- role
- created_at
- updated_at

### Events
- id
- title
- description
- category
- date
- location
- total_seats
- available_seats
- price
- organizer_id
- created_at
- updated_at

### Bookings
- id
- event_id
- attendee_id
- tickets_booked
- total_price
- status
- created_at
- updated_at

## Error Handling

The API uses centralized error handling with appropriate HTTP status codes.

| Status Code | Description |
|---|---|
| 200 | OK |
| 201 | Created |
| 400 | Bad Request |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Not Found |
| 409 | Conflict |
| 500 | Internal Server Error |

## Security

- Passwords are hashed using bcrypt.
- JWT is used for authentication.
- Role-based access control protects restricted routes.
- SQL queries use parameterized statements.
- Database transactions maintain booking consistency.

## Author

**Sharmin Akter**



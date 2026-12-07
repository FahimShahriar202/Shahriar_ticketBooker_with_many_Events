# 🎉 EventHive – Event & Ticket Booking Platform

## Project Overview

EventHive is a REST API based backend application for managing events and ticket bookings. The application allows users to register, log in, browse events, book tickets and manage their bookings. Organizers can create, update and delete their own events.

This project is developed using Node.js, Express.js, TypeScript and PostgreSQL. It follows a modular architecture to keep the code organized and maintainable. JWT authentication, role based authorization, password hashing, parameterized SQL queries and centralized error handling are used throughout the application.

## Live Links

- **Live Deployment:** https://ticket-booker-three.vercel.app/

- **GitHub Repository:** https://github.com/FahimShahriar202/Shahriar_ticketBooker_with_many_Events


## Features

### Authentication and Authorization

- User registration and login.
- Password hashing using bcryptjs.
- JWT based authentication.
- Role based authorization for attendees and organizers.
- Resource ownership validation.

### Event Management

- Create, update and delete events.
- Retrieve all available events.
- Search events by title or description.
- Retrieve individual event details along with organizer information.
- Automatic available seat management.
- Prevent event deletion when confirmed bookings exist.

### Ticket Booking Management

- Book tickets for events.
- Validate available seats before booking.
- Automatically calculate the total ticket price.
- Retrieve personal booking history.
- Cancel existing bookings.
- Restore available seats after cancellation.
- Prevent organizers from booking their own events.
- Prevent bookings and cancellations after an event has started.

### Additional Features

- Modular project architecture.
- Centralized error handling using a custom AppError class.
- Request data validation.
- PostgreSQL connection pooling.
- Parameterized SQL queries.
- Automatic database table initialization.
- Consistent API response structure.

## Technology Stack

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express.js | Backend framework |
| TypeScript | Type safety |
| PostgreSQL | Relational database |
| NeonDB | Cloud database hosting |
| pg | PostgreSQL database connection |
| bcryptjs | Password hashing |
| jsonwebtoken | JWT authentication |
| dotenv | Environment variable management |
| CORS | Cross origin resource sharing |
| tsx | TypeScript execution |
| Postman | API testing |

## User Roles and Permissions

| Feature | Attendee | Organizer |
|---|---|---|
| Register and login | Yes | Yes |
| Browse events | Yes | Yes |
| Search events | Yes | Yes |
| View event details | Yes | Yes |
| Create events | No | Yes |
| Update own events | No | Yes |
| Delete own events | No | Yes |
| Book tickets | Yes | Yes, except own events |
| View own bookings | Yes | Yes |
| Cancel own bookings | Yes | Yes |

## Project Architecture

The project follows a feature based modular architecture.

Each module contains separate route, controller, service and interface files.

- **Route:** Defines API endpoints and middleware.
- **Controller:** Handles incoming requests and sends responses.
- **Service:** Contains business logic and database queries.
- **Interface:** Defines TypeScript types and data structures.
- **Middleware:** Handles authentication, authorization and errors.
- **Config:** Manages environment variables and database connections.
- **Utils:** Contains reusable helper functions.

## Project Structure

```
eventhive-api/
│
├── src/
│   ├── config/
│   │   ├── index.ts
│   │   ├── db.ts
│   │   └── initDb.ts
│   │
│   ├── middlewares/
│   │   ├── auth.middleware.ts
│   │   └── globalErrorHandler.ts
│   │
│   ├── modules/
│   │   ├── auth/
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.service.ts
│   │   │   ├── auth.route.ts
│   │   │   └── auth.interface.ts
│   │   │
│   │   ├── events/
│   │   │   ├── event.controller.ts
│   │   │   ├── event.service.ts
│   │   │   ├── event.route.ts
│   │   │   └── event.interface.ts
│   │   │
│   │   └── bookings/
│   │       ├── booking.controller.ts
│   │       ├── booking.service.ts
│   │       ├── booking.route.ts
│   │       └── booking.interface.ts
│   │
│   ├── types/
│   │   └── express.d.ts
│   │
│   ├── utils/
│   │   ├── AppError.ts
│   │   ├── jwtHelpers.ts
│   │   └── passwordHelpers.ts
│   │
│   ├── app.ts
│   └── server.ts
│
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
├── tsconfig.json
└── README.md
```

## Database Schema

The application uses three relational database tables.

### Users Table

Stores registered user information.

| Column | Description |
|---|---|
| id | Primary key |
| name | User's full name |
| email | Unique email address |
| password | Hashed password |
| role | attendee or organizer |
| created_at | Account creation time |
| updated_at | Last update time |

### Events Table

Stores event information and seat availability.

| Column | Description |
|---|---|
| id | Primary key |
| title | Event title |
| description | Event description |
| category | Event category |
| date | Event date and time |
| location | Event location |
| total_seats | Total number of seats |
| available_seats | Remaining available seats |
| price | Price per ticket |
| organizer_id | Foreign key referencing users |
| created_at | Event creation time |
| updated_at | Last update time |

### Bookings Table

Stores ticket booking information.

| Column | Description |
|---|---|
| id | Primary key |
| event_id | Foreign key referencing events |
| attendee_id | Foreign key referencing users |
| tickets_booked | Number of tickets booked |
| total_price | Total booking price |
| status | confirmed or cancelled |
| created_at | Booking creation time |
| updated_at | Last update time |

### Database Relationships

- One user can organize multiple events.
- One user can have multiple bookings.
- One event can have multiple bookings.
- Each booking belongs to one user and one event.

## API Endpoints

### Authentication Module

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/api/v1/auth/signup` | Register a new user | Public |
| POST | `/api/v1/auth/login` | Login and receive JWT token | Public |

### Events Module

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/api/v1/events` | Create an event | Organizer |
| GET | `/api/v1/events` | Retrieve all events | Public |
| GET | `/api/v1/events/:id` | Retrieve a single event | Public |
| PATCH | `/api/v1/events/:id` | Update an event | Event owner |
| DELETE | `/api/v1/events/:id` | Delete an event | Event owner |

### Bookings Module

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/api/v1/bookings` | Book event tickets | Authenticated user |
| GET | `/api/v1/bookings` | Retrieve personal bookings | Authenticated user |
| PATCH | `/api/v1/bookings/:id/cancel` | Cancel a booking | Booking owner |

## API Documentation

### 1. User Registration

**POST** `/api/v1/auth/signup`

Registers a new user as an attendee or organizer. The default role is attendee if no role is provided.

Request Body:

```json
{
    "name": "John Smith",
    "email": "john@example.com",
    "password": "examplePassword123",
    "role": "organizer"
}
```

Success Response: `201 Created`

The response contains the registered user's ID, name, email, role and timestamps. The password is not returned.

Possible Errors: `400`, `409`

### 2. User Login

**POST** `/api/v1/auth/login`

Authenticates a registered user and returns a JWT token.

Request Body:

```json
{
    "email": "john@example.com",
    "password": "examplePassword123"
}
```

Success Response: `200 OK`

```json
{
    "success": true,
    "message": "Login successful",
    "data": {
        "token": "JWT_TOKEN",
        "user": {
            "id": 1,
            "name": "John Smith",
            "email": "john@example.com",
            "role": "organizer"
        }
    }
}
```

Possible Errors: `400`, `401`

### 3. Create Event

**POST** `/api/v1/events`

Allows an organizer to create a new event. The organizer ID is extracted from the JWT token.

Request Body:

```json
{
    "title": "Machine Learning Masterclass",
    "description": "Learn machine learning using Python.",
    "category": "tech",
    "date": "2027-12-22T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 80,
    "price": 1000
}
```

The available seats are initially equal to the total seats.

Success Response: `201 Created`

The response contains the newly created event information.

Possible Errors: `400`, `401`, `403`

### 4. Get All Events

**GET** `/api/v1/events`

Retrieves all events ordered by creation time, with the newest events appearing first.

An optional search parameter can be used to search by event title or description.

```http
GET /api/v1/events?search=Machine
```

The search is case insensitive.

Success Response: `200 OK`

Returns an array of events. If no events are found, an empty array is returned.

### 5. Get Single Event

**GET** `/api/v1/events/:id`

Retrieves a specific event using its ID along with the organizer's information.

The event data contains a nested organizer object.

```json
{
    "id": 1,
    "name": "John Smith",
    "email": "john@example.com"
}
```

Success Response: `200 OK`

Possible Errors: `400`, `404`

### 6. Update Event

**PATCH** `/api/v1/events/:id`

Allows an organizer to update an event that belongs to them.

Request Body Example:

```json
{
    "title": "Advanced Machine Learning Masterclass",
    "total_seats": 100,
    "price": 1200
}
```

Updatable fields:

- title
- description
- category
- date
- location
- total_seats
- price

Only the provided fields are updated. The total number of seats cannot be lower than the number of confirmed tickets already booked.

Success Response: `200 OK`

Returns the updated event information.

Possible Errors: `400`, `401`, `403`, `404`

### 7. Delete Event

**DELETE** `/api/v1/events/:id`

Allows an organizer to delete their own event. An event cannot be deleted if it has confirmed bookings.

Success Response: `200 OK`

```json
{
    "success": true,
    "message": "Event deleted successfully",
    "data": null
}
```

Possible Errors: `400`, `401`, `403`, `404`

### 8. Book Event Tickets

**POST** `/api/v1/bookings`

Allows an authenticated user to book tickets for an event.

Request Body:

```json
{
    "event_id": 1,
    "tickets_booked": 2
}
```

Business Rules:

- The event must exist.
- The event must not have started.
- Sufficient seats must be available.
- Organizers cannot book their own events.
- The total price is calculated by multiplying the ticket price by the number of tickets.
- Available seats are reduced after successful booking.
- The initial booking status is confirmed.

Success Response: `201 Created`

```json
{
    "success": true,
    "message": "Tickets booked successfully",
    "data": {
        "id": 1,
        "event_id": 1,
        "attendee_id": 2,
        "tickets_booked": 2,
        "total_price": "2000.00",
        "status": "confirmed",
        "created_at": "2027-12-01T10:00:00.000Z",
        "updated_at": "2027-12-01T10:00:00.000Z"
    }
}
```

Possible Errors: `400`, `401`, `403`, `404`

### 9. Get User Bookings

**GET** `/api/v1/bookings`

Retrieves all bookings belonging to the currently authenticated user. Bookings are ordered from newest to oldest.

Success Response: `200 OK`

```json
{
    "success": true,
    "message": "Bookings retrieved successfully",
    "data": [
        {
            "id": 1,
            "event": {
                "id": 1,
                "title": "Machine Learning Masterclass",
                "date": "2027-12-22T10:00:00.000Z",
                "location": "Dhaka Tech Hub"
            },
            "tickets_booked": 2,
            "total_price": "2000.00",
            "status": "confirmed",
            "created_at": "2027-12-01T10:00:00.000Z"
        }
    ]
}
```

If the user has no bookings, an empty array is returned.

Possible Errors: `401`

### 10. Cancel Booking

**PATCH** `/api/v1/bookings/:id/cancel`

Allows an authenticated user to cancel their own booking.

The booking ID is provided through the URL parameter. No request body is required.

Business Rules:

- The booking must exist.
- The booking must belong to the authenticated user.
- The booking must not be already cancelled.
- The associated event must not have started.
- The booking status is updated to cancelled.
- Booked tickets are added back to the event's available seats.

Success Response: `200 OK`

```json
{
    "success": true,
    "message": "Booking cancelled successfully",
    "data": {
        "id": 1,
        "event_id": 1,
        "attendee_id": 2,
        "tickets_booked": 2,
        "total_price": "2000.00",
        "status": "cancelled",
        "created_at": "2027-12-01T10:00:00.000Z",
        "updated_at": "2027-12-02T10:00:00.000Z"
    }
}
```

Possible Errors: `400`, `401`, `403`, `404`, `409`

## Authentication

Protected API endpoints require a valid JWT token in the Authorization header.

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

The application also accepts the token directly.

```http
Authorization: YOUR_JWT_TOKEN
```

After successful token verification, the decoded user ID and role are attached to the request object. These values are used for authorization and ownership validation.

## API Response Structure

### Success Response

```json
{
    "success": true,
    "message": "Operation completed successfully",
    "data": {}
}
```

### Error Response

```json
{
    "success": false,
    "message": "Error description"
}
```

## HTTP Status Codes

| Status Code | Description |
|---|---|
| 200 | Successful request |
| 201 | Resource created successfully |
| 400 | Invalid request or business rule violation |
| 401 | Missing or invalid authentication token |
| 403 | Insufficient permission |
| 404 | Resource not found |
| 409 | Duplicate resource or conflicting state |
| 500 | Internal server error |

## Installation and Setup

### Prerequisites

Make sure the following are available:

- Node.js 22.x or 24.x LTS
- npm
- Git
- PostgreSQL database or NeonDB account
- Postman for API testing

### Step 1: Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd eventhive-api
```

### Step 2: Install Dependencies

```bash
npm install
```

### Step 3: Configure Environment Variables

Create a `.env` file in the root directory of the project.

Use the `.env.example` file as a reference.

```env
PORT=5000
NODE_ENV=development
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=7d
```

Replace the database connection string and JWT secret with your own values.

The `.env` file should not be uploaded to GitHub because it contains sensitive information.

### Step 4: Run the Application

Start the development server.

```bash
npm run dev
```

The server will run at:

```http
http://localhost:5000
```

The required database tables are initialized when the application starts.

### Step 5: TypeScript Compilation

To check for TypeScript errors:

```bash
npx tsc --noEmit
```

To compile the project:

```bash
npm run build
```

## API Testing

The API endpoints can be tested using Postman.

Recommended testing sequence:

1. Register an organizer account.
2. Login as the organizer and collect the JWT token.
3. Create an event.
4. Retrieve all events.
5. Retrieve a single event.
6. Update the event.
7. Register and login as an attendee.
8. Book tickets using the attendee's token.
9. Retrieve the attendee's booking history.
10. Cancel the booking and verify that the available seats are restored.
11. Delete the event using the organizer's token when no confirmed bookings remain.

Authentication, authorization, invalid input, resource ownership and booking validation should also be tested.

## Security and Error Handling

The application uses the following practices:

- Password hashing using bcryptjs.
- JWT token verification.
- Role based access control.
- Resource ownership validation.
- Parameterized SQL queries to prevent SQL injection.
- Environment variables for sensitive credentials.
- Centralized error handling using AppError.
- Database constraints and input validation.

## Learning Outcomes

Through this project, I gained practical experience in backend development using Node.js, Express.js, TypeScript and PostgreSQL.

I also learned how to implement authentication and authorization using JWT, work with relational databases, use SQL JOIN queries, manage database connections, implement business logic and handle errors using a centralized error handling system.

This project helped me understand how different backend modules work together to build a complete REST API.
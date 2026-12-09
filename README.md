# Calendly Node Project
A scheduling backend inspired by Calendly/Topmate. It provides host event types, weekly availability rules, availability exceptions, generated bookable slots, bookings, email notifications, Temporal workflows, and  Google Calendar integration.

## Stack
- Node.js and TypeScript (ES modules)
- Express 5
- PostgreSQL
- Prisma 7
- Temporal
- Nodemailer and MailHog
- Google Calendar API
- Luxon and Zod
- Docker and Docker Compose

## Features
- Create and manage users and event types
- Configure weekly availability and exception dates
- Pre-generate time slots for hosts
- Create and list bookings
- Send booking notification email through Nodemailer
- Run slot generation and notification activities through Temporal
- Create Google Calendar events through OAuth


## Installation
npm install
npx prisma generate

Create a `.env` file in the project root.
PORT=5000
DATABASE_URL=postgresql://user:password@host:5432/database

SLOT_GENERATION_DAYS=30
TEMPORAL_ADDRESS=localhost:3000
TEMPORAL_NAMESPACE=default
TEMPORAL_TASK_QUEUE=calendlyNodeProject-tasks

SMTP_HOST=localhost
SMTP_PORT=1025
SMTP_USER=
SMTP_PASS=
EMAIL_FROM=Calendly <noreply@example.com>

GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_REDIRECT_URI=
GOOGLE_REFRESH_TOKEN=
GOOGLE_SENDER_EMAIL=info@example.com
GLE_CALENDAR_ID=

Only `DATABASE_URL` is required for the server to initialize its Prisma connection. PostgreSQL must exist separately. The Docker Compose file provides Temporal, Temporal UI, and MailHog, not a PostgreSQL container.

## Database Setup
Apply the existing migrations:
npx prisma migrate deploy

To create a migration while developing:
npx prisma migrate dev

Prisma configuration is in `prisma7.config.ts`, and the schema is in `prisma/schema.prisma`. The generated Prisma client is written under `generated/prisma`.

## Start the Infrastructure
docker compose up
Services:

- Temporal gRPC: `localhost:3000`
- Temporal UI: `http://localhost:8081`
- MailHog SMTP: `localhost:1025`
- MailHog web UI: `http://localhost:8025`

The Temporal container expects PostgreSQL available on `host.docker.internal` with the credentials configured in `docker-compose.yml`. Update that configuration if your local PostgreSQL setup differs.

## Run the Application

API server:
npm run dev

Temporal worker in a separate terminal:
npm run dev:worker

## Google Calendar Setup
Google Calendar integration is optional. Booking and Temporal services check whether it is configured before creating a calendar event.

## Authentication
This project currently uses header-based development authentication. Protected routes require:

x-user-id: <existing-user-id>

The middleware verifies that the ID belongs to an existing user. Protected routes do not yet use passwords or bearer/JWT authentication.

## API Routes
Health:
- `GET /health`

Users:
- `GET /api/v1/users/all`
- `POST /api/v1/users`
- `GET /api/v1/users/:id`
- `PATCH /api/v1/users/:id`
- `DELETE /api/v1/users/:id`

Event types:
- `GET /api/v1/eventTypes/all`
- `GET /api/v1/eventTypes/:id`
- `POST /api/v1/eventTypes`
- `PATCH /api/v1/eventTypes/:id`
- `DELETE /api/v1/eventTypes/:id`

Public event lookup:
- `GET /api/v1/public/users/:userId/eventTypes/:slug`

Availability:
- `GET /api/v1/availability/rules`
- `POST /api/v1/availability/rules`
- `PATCH /api/v1/availability/rules/:id`
- `DELETE /api/v1/availability/rules/:id`
- `GET /api/v1/availability/exceptions`
- `POST /api/v1/availability/exceptions`
- `PATCH /api/v1/availability/exceptions/:id`
- `DELETE /api/v1/availability/exceptions/:id`

Bookings:
- `GET /api/v1/bookings`
- `POST /api/v1/bookings`

Google OAuth callback:
- `GET /api/intregrtion/google/callback`
The Google integration URL contains `intregrtion` exactly as registered in `src/app.ts`.

## Available npm Scripts
npm run dev            Start the Express API with nodemon and tsx
npm run dev:worker     Start the Temporal worker with nodemon and tsx
npm run google:setup   Print a Google OAuth authorization URL

## Project Structure
src/
  app.ts                 Express application and route registration
  server.ts              Server startup
  config/                Database, environment, SMTP, and Temporal setup
  controllers/           HTTP request handlers
  dtos/                  Zod request schemas
  mailer/                Booking email templates
  middlewares/           Authentication, validation, and error handling
  repositories/          Prisma data access
  routes/                Express routers
  services/              Business logic and integrations
  temporal/              Temporal worker, workflows, and activities
  utils/                 Shared errors and Google setup utilities
prisma/
  schema.prisma          Database models
  migrations/            SQL migrations
temporal/
  dynamicConfig/         Temporal dynamic configuration
docker-compose.yml       Temporal, Temporal UI, and MailHog services

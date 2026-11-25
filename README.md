# MediCare — Smart Medicine Reminder

A responsive MERN application for managing medicines, daily schedules, dose records, and personal details. The frontend and REST API are separate applications under `client/` and `server/`.

## Features

- Account registration, login, JWT sessions, protected pages, and logout.
- Add, edit, list, and delete medicines with dosage, frequency, schedule, dates, and instructions.
- Daily dose schedule with taken/missed tracking and paginated dose history.
- Dashboard with medicine and dose counts, progress, and reminders.
- In-app reminders while signed in and optional browser notifications.
- Profile editing and account-specific data access.
- Responsive layouts for mobile, tablet, and desktop.

## Requirements

- Node.js 18 or newer and npm.
- MongoDB running locally, or a MongoDB connection string.

## Setup

1. Install the project dependencies from the project root:

   ```sh
   npm install
   npm install --prefix server
   npm install --prefix client
   ```

2. Create and configure the environment files:

   ```sh
   cp server/.env.example server/.env
   cp client/.env.example client/.env
   ```

   Set `MONGODB_URI` in `server/.env` to your MongoDB connection string and replace `JWT_SECRET` with a private random value of at least 32 characters. `CLIENT_ORIGIN` should match the frontend origin (default `http://localhost:5173`). Set `VITE_API_URL` in `client/.env` if the API is not at `http://localhost:5000/api`.

3. Ensure MongoDB is running, then start both the API and frontend from the project root:

   ```sh
   npm run dev
   ```

   `npm start` is also available as a development alias. Open `http://localhost:5173`; check API availability at `http://localhost:5000/api/health`.

For separate terminals, use `npm run dev:server` and `npm run dev:client`.

For production, build the frontend with `npm run build` and start the API with `npm run start:server`. Serve the generated `client/dist` directory from a static host configured to route SPA requests to `index.html`.

## REST API

All endpoints are prefixed with `/api`. Protected routes require `Authorization: Bearer <token>`.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| POST | `/auth/register`, `/auth/login` | Register or sign in |
| GET | `/auth/me` | Read current account |
| GET, POST | `/medicines` | List or add medicines |
| GET, PUT, DELETE | `/medicines/:id` | Read, update, or remove a medicine |
| GET | `/dashboard?date=YYYY-MM-DD` | Dashboard summary |
| GET | `/doses/today?date=YYYY-MM-DD` | Get or initialize that day's scheduled doses |
| GET | `/doses/history?page=1&limit=30` | Paginated intake history; supports optional `date` |
| PATCH | `/doses/:id` | Set a dose to `taken` or `missed` |
| PUT | `/users/profile` | Update profile details |

Dose schedule records are created idempotently per medicine/date/time when the dashboard or schedule is loaded. Browser reminders require the app to be open; browser notification permission is optional and requested explicitly from the Schedule page.

## Project layout

```text
client/
  public/
  src/
    components/  Shared layout, protected routes, dose rows, reminders, notifications
    context/     Authentication state
    pages/       Home, auth, dashboard, medicines, schedule, history, profile, 404
    services/    API client and date helpers
server/
  config/        MongoDB connection
  controllers/   REST endpoint handlers
  middleware/    Authentication and error handling
  models/        User, Medicine, and DoseHistory schemas
  routes/        REST API routes
  services/      Schedule generation
```
# web-application

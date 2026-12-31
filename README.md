# Expense Tracker (MERN)

A full-stack expense tracker where users register, log in and manage their own income and expenses.

**Live demo:** https://ext.krushilwebservices.in/

## Features
- JWT authentication (register and login)
- Add, edit and delete transactions
- Income & Expense Management
- Filter by type, category and date range
- Monthly Financial Summary
- Interactive Dashboard
- Pie chart of expenses by category
- Each user sees only their own data
- Responsive User Interface

## Screenshots

> Add your project screenshots to the `screenshots/` folder in this repository. Keep the filenames below or update the paths to match your actual image filenames.

### Register
![Register](screenshots/register-page.png)

### Login
![Login](screenshots/login-page.png)

### Dashboard-A
![Dashboard](screenshots/dashboard-page(a).png)

### Dashboard-B
![Dashboard](screenshots/dashboard-page(b).png)

## Tech stack
MongoDB Atlas, Express, React (Vite), Node.js, Mongoose, Axios, Recharts

## Run locally
1. Clone the repo.
2. In `server`, create `.env` with `MONGO_URI`, `JWT_SECRET` and `PORT=5000`, then run `npm install` and `node server.js`.
3. In `client`, create `.env` with `VITE_API_URL=http://localhost:5000`, then run `npm install` and `npm run dev`.

## API
| Method | Route | Description |
|---|---|---|
| POST | /api/auth/register | Create account |
| POST | /api/auth/login | Log in |
| GET | /api/transactions | List your transactions |
| POST | /api/transactions | Add a transaction |
| PUT | /api/transactions/:id | Update a transaction |
| DELETE | /api/transactions/:id | Delete a transaction |

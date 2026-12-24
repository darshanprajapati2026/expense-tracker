# Expense Tracker (MERN)

A full-stack expense tracker where users register, log in and manage their own income and expenses.

**Live demo:** https://your-app.vercel.app

## Features
- JWT authentication (register and login)
- Add, edit and delete transactions
- Filter by type, category and date range
- Pie chart of expenses by category
- Each user sees only their own data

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

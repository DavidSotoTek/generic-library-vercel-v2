# Library Management System

## Setup

1. Create a Supabase project and set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in `.env.local`.
2. Apply `supabase/schema.sql` to your Supabase database (SQL editor).
3. Ensure an admin profile exists by inserting into `profiles` with `role='admin'` for your user.
4. Install dependencies and run locally:

```bash
npm install
npm run dev
```

## API Reference

- `GET /api/books` — list books
- `POST /api/books` — create book (admin)
- `GET /api/books/:id` — get book
- `PUT /api/books/:id` — update book (admin)
- `DELETE /api/books/:id` — delete book (admin)
- `GET /api/borrowers` — list borrowers
- `POST /api/borrowers` — create borrower (admin)
- `GET /api/borrowers/:id` — get borrower
- `PUT /api/borrowers/:id` — update borrower (admin)
- `DELETE /api/borrowers/:id` — delete borrower (admin)
- `GET /api/transactions` — list transactions
- `POST /api/transactions` — create transaction (checkout)
- `POST /api/transactions/checkout` — checkout with auto due-date calculation
- `POST /api/transactions/return` — mark transaction returned
- `GET /api/books/export` — export inventory CSV

## User Guide

- Login via `/login` using Supabase Auth credentials.
- Use navigation to manage Books, Borrowers, Transactions, and view Reports.
- Admins can create, edit, and delete entities; users can view and perform checkouts.

## Deployment

- Use Vercel; set environment variables in Vercel project settings. The CI workflow runs lint, typecheck, tests, and build on pushes.
 - For overdue tracking, schedule a cron to call `POST /api/maintenance/update-overdue` daily.

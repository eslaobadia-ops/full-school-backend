
Jaycrest Group of School - Starter Website (Frontend + Backend)
=============================================================

This is a development scaffold containing:
- An Express backend (backend/server.js) using lowdb (JSON DB)
- Static frontend served from backend/public
- Auth (register/login), admin student creation, result checker, mock payment recording

How to run (development)
------------------------
1. Ensure you have Node.js (>=16) installed.
2. Open a terminal in the backend folder:
   cd backend
   npm install
   npm start
3. Visit http://localhost:4000

Default admin credentials
-------------------------
email: admin@jaycrest.edu
password: Admin@123

Notes & Next steps
------------------
- This is a starter scaffold. For production:
  - Replace JWT secret (set env JWT_SECRET)
  - Use a real database (Postgres, MySQL, MongoDB) instead of lowdb
  - Integrate real payment gateway (Stripe/Flutterwave/Paystack) and secure webhooks
  - Add email verification, password reset, input validation, logging, rate limits
  - Serve behind HTTPS

If you want, I can:
- Expand the UI into a React app with modern design
- Integrate a real payment provider (requires your keys)
- Add file uploads (student photo), printable receipts, and more features
